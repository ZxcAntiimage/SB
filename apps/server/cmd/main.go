package main

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"io"
	"log"
	"net/http"
	"os"
	"regexp"
	"server/internal/database"
	"server/internal/models"
	"time"
)

type server struct {
	pool     *pgxpool.Pool
	products map[string]models.Product
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
func main() {
	ctx := context.Background()
	if len(os.Args) == 2 && os.Args[1] == "check-smtp" {
		if err := deliver(ctx, 0, ""); err != nil {
			log.Fatalf("SMTP check failed: %s", failureReason(err))
		}
		log.Printf("SMTP check OK (%s), no message sent", env("SMTP_HOST", "127.0.0.1"))
		return
	}
	pool, err := database.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("PostgreSQL unavailable")
	}
	defer pool.Close()
	s := server{pool, map[string]models.Product{}}
	data, err := os.ReadFile(env("CATALOG", "../web/lib/catalog.json"))
	if err != nil {
		log.Fatal(err)
	}
	var products []models.Product
	if json.Unmarshal(data, &products) != nil || len(products) == 0 {
		log.Fatal("invalid catalog")
	}
	for _, p := range products {
		if p.ID == "" || p.Price <= 0 || s.products[p.ID].ID != "" {
			log.Fatal("invalid product")
		}
		s.products[p.ID] = p
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		if pool.Ping(r.Context()) != nil {
			w.WriteHeader(503)
		}
	})
	mux.HandleFunc("POST /api/orders", s.order)
	go s.notify()
	api := http.Server{Addr: env("HTTP_ADDR", "127.0.0.1:8080"), Handler: mux, ReadTimeout: 8 * time.Second, WriteTimeout: 12 * time.Second, IdleTimeout: 60 * time.Second}
	log.Fatal(api.ListenAndServe())
}

var validKey = regexp.MustCompile(`^[a-zA-Z0-9-]{16,80}$`)

func (s server) order(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	key := r.Header.Get("Idempotency-Key")
	var req models.Request
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 16384))
	dec.DisallowUnknownFields()
	if !validKey.MatchString(key) || dec.Decode(&req) != nil || dec.Decode(new(any)) != io.EOF {
		w.WriteHeader(400)
		return
	}
	total, ok := req.Validate(s.products)
	if !ok {
		w.WriteHeader(422)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 6*time.Second)
	defer cancel()
	id, err := s.save(ctx, key, req, total)
	if err == pgx.ErrNoRows {
		w.WriteHeader(409)
		return
	}
	if err != nil {
		log.Print("order persistence failed")
		w.WriteHeader(503)
		return
	}
	fmt.Fprintf(w, `{"id":%d}`, id)
}
func (s server) save(ctx context.Context, key string, r models.Request, total int) (int64, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback(ctx)
	data, _ := json.Marshal(r)
	hash := sha256.Sum256(data)
	var id int64
	err = tx.QueryRow(ctx, `INSERT INTO orders(request_key,fingerprint,customer_name,customer_phone,customer_email,comment,total_amount,consent_version)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(request_key) DO NOTHING RETURNING id`, key, hash[:], r.Name, r.Phone, r.Email, r.Comment, total, r.Version).Scan(&id)
	if err == pgx.ErrNoRows {
		err = tx.QueryRow(ctx, "SELECT id FROM orders WHERE request_key=$1 AND fingerprint=$2", key, hash[:]).Scan(&id)
		return id, err
	}
	if err != nil {
		return 0, err
	}
	for _, i := range r.Items {
		p := s.products[i.ID]
		_, err = tx.Exec(ctx, `INSERT INTO order_items(order_id,sku,product_name,unit_price,quantity) VALUES($1,$2,$3,$4,$5)`, id, p.ID, p.Name, p.Price, i.Quantity)
		if err != nil {
			return 0, err
		}
	}
	return id, tx.Commit(ctx)
}
