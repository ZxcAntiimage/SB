package main

import (
	httphandler "backend/internal/handler/http"
	"backend/internal/mailer"
	"backend/internal/repository/postgres"
	"backend/internal/usecase"
	"backend/internal/workers"
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	pgDSN := os.Getenv("PG_DSN")
	httpAddr := envOrDefault("HTTP_ADDR", ":8080")
	if port := os.Getenv("PORT"); port != "" {
	    httpAddr = ":" + port
	}

	pgPool, err := pgxpool.New(ctx, pgDSN)
	if err != nil {
		slog.Error("pgxpool connect failed", "err", err)
		os.Exit(1)
	}
	defer pgPool.Close()

	emailSender := mailer.NewSMTPSender(mailer.Config{
		Host:     envOrDefault("SMTP_HOST", "localhost"),
		Port:     envOrDefault("SMTP_PORT", "1025"),
		Username: os.Getenv("SMTP_USER"),
		Password: os.Getenv("SMTP_PASS"),
		From:     envOrDefault("SMTP_FROM", "shop@example.test"),
		ToOwner:  envOrDefault("ORDER_NOTIFY_EMAIL", "orders@example.test"),
	})

	repo := postgres.NewOrderRepo(pgPool)
	orderSvc := usecase.NewOrderService(repo)
	orderHandler := httphandler.NewOrderHandler(orderSvc)

	r := chi.NewRouter()
	r.Use(
		middleware.RequestID,
		middleware.RealIP,
		middleware.Recoverer,
		middleware.Timeout(10*time.Second),
		cors.Handler(cors.Options{
			AllowedOrigins: []string{"*"},
			AllowedMethods: []string{"GET", "POST", "OPTIONS"},
			AllowedHeaders: []string{"Accept", "Authorization", "Content-Type", "Idempotency-Key"},
		}),
	)
	orderHandler.RegisterRoutes(r)
	r.Get("/api/products", func(w http.ResponseWriter, req *http.Request) {
		products, err := repo.Products(req.Context())
		if err != nil {
			http.Error(w, "catalog unavailable", http.StatusServiceUnavailable)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_ = json.NewEncoder(w).Encode(products)
	})
	r.Get("/healthz", func(w http.ResponseWriter, req *http.Request) {
		if err := pgPool.Ping(req.Context()); err != nil {
			http.Error(w, "database unavailable", 503)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})

	srv := &http.Server{
		Addr:    httpAddr,
		Handler: r,
	}

	workerDone := make(chan struct{})
	go func() {
		defer close(workerDone)
		workers.RunOrderNotifications(ctx, repo, emailSender)
	}()

	go func() {
		slog.Info("http server starting", "addr", httpAddr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			slog.Error("http server error", "err", err)
			stop()
		}
	}()

	<-ctx.Done()
	slog.Info("shutting down...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdownCtx)
	<-workerDone
}

func envOrDefault(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
