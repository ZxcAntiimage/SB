package main

import (
	"context"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"server/internal/database"
	"server/internal/models"
)

const example = `{"name":"Ирина","email":"test@example.org","phone":"+79991234567","consent":true,"version":"v1","items":[{"id":"test","quantity":2}]}`

func TestOrder(t *testing.T) {
	s := server{products: map[string]models.Product{"test": {ID: "test", Name: "Тест", Price: 123}}}
	key := "test-key-1234567890"
	post := orderPoster(t, s, key)
	post(example+"{}", 400)
	post(strings.Replace(example, "quantity", "price", 1), 400)
	for from, to := range map[string]string{"true": "false", "Ирина": " ", "@": "", "+7": "8", "test\",": "unknown\",", "v1": "v0", "quantity\":2": "quantity\":21"} {
		post(strings.Replace(example, from, to, 1), 422)
	}
}
func TestPostgres(t *testing.T) {
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("requires disposable migrated database")
	}
	ctx := context.Background()
	pool, err := database.Connect(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	s := server{pool, map[string]models.Product{"test": {ID: "test", Name: "Тест", Price: 123}}}
	var key string
	if err = pool.QueryRow(ctx, "select gen_random_uuid()::text").Scan(&key); err != nil {
		t.Fatal(err)
	}
	defer pool.Exec(ctx, "delete from orders where request_key=$1", key)
	post := orderPoster(t, s, key)
	if post(example, 200) != post(example, 200) {
		t.Fatal("duplicate order")
	}
	post(strings.Replace(example, "Ирина", "Анна", 1), 409)
	var n int
	if err = pool.QueryRow(ctx, "select count(*) from orders o join order_items i on o.id=i.order_id where request_key=$1 and total_amount=246 and i.quantity=2", key).Scan(&n); err != nil || n != 1 {
		t.Fatal(n, err)
	}
}
func orderPoster(t *testing.T, s server, key string) func(string, int) string {
	return func(body string, status int) string {
		t.Helper()
		req := httptest.NewRequest("POST", "/api/orders", strings.NewReader(body))
		req.Header.Set("Idempotency-Key", key)
		w := httptest.NewRecorder()
		s.order(w, req)
		if w.Code != status {
			t.Fatalf("expected %d, got %d", status, w.Code)
		}
		return w.Body.String()
	}
}
