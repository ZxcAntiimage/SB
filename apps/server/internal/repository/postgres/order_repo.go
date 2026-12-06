package postgres

import (
	"backend/internal/domain"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"github.com/jackc/pgx/v5"
	"math"
	"slices"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

type OrderRepo struct {
	pool *pgxpool.Pool
}

func NewOrderRepo(pool *pgxpool.Pool) *OrderRepo {
	return &OrderRepo{pool: pool}
}

func (r *OrderRepo) CreateWithOutbox(
	ctx context.Context,
	order domain.Order,
	event domain.OrderCreatedEvent,
	key, fingerprint string,
) (uuid.UUID, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return uuid.Nil, fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	if key != "" {
		tag, err := tx.Exec(ctx, `INSERT INTO order_requests(request_key,fingerprint,order_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`, key, fingerprint, order.ID)
		if err != nil {
			return uuid.Nil, err
		}
		if tag.RowsAffected() == 0 {
			var saved string
			var id uuid.UUID
			if err := tx.QueryRow(ctx, "SELECT fingerprint,order_id FROM order_requests WHERE request_key=$1", key).Scan(&saved, &id); err != nil {
				return uuid.Nil, err
			}
			if saved != fingerprint {
				return uuid.Nil, domain.ErrDuplicateOrder
			}
			return id, nil
		}
	}
	order.Items = slices.Clone(order.Items)
	for i := range order.Items {
		item := &order.Items[i]
		var price int64
		err := tx.QueryRow(ctx, "SELECT name,unit_price_kopecks FROM products WHERE id=$1 FOR SHARE", item.SKU).Scan(&item.Title, &price)
		if errors.Is(err, pgx.ErrNoRows) {
			return uuid.Nil, domain.ErrProductChanged
		}
		if err != nil {
			return uuid.Nil, err
		}
		if price != item.UnitPriceKopecks {
			return uuid.Nil, domain.ErrProductChanged
		}
		if price > (math.MaxInt64-order.TotalKopecks)/int64(item.Quantity) {
			return uuid.Nil, domain.ErrInvalidInput
		}
		order.TotalKopecks += price * int64(item.Quantity)
	}
	event.Items = order.Items
	event.TotalKopecks = order.TotalKopecks

	_, err = tx.Exec(ctx, `
		INSERT INTO orders (id, customer_name, customer_email, customer_phone, consent_accepted, total_kopecks, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
	`, order.ID, order.CustomerName, order.CustomerEmail, order.CustomerPhone, order.Consent, order.TotalKopecks, order.CreatedAt)
	if err != nil {
		return uuid.Nil, fmt.Errorf("insert order: %w", err)
	}

	for _, item := range order.Items {
		_, err = tx.Exec(ctx, `
			INSERT INTO order_items (order_id, sku, title, unit_price_kopecks, quantity)
			VALUES ($1, $2, $3, $4, $5)
		`, order.ID, item.SKU, item.Title, item.UnitPriceKopecks, item.Quantity)
		if err != nil {
			return uuid.Nil, fmt.Errorf("insert order item: %w", err)
		}
	}

	payload, err := json.Marshal(event)
	if err != nil {
		return uuid.Nil, fmt.Errorf("marshal outbox payload: %w", err)
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO outbox_events (id, payload, created_at)
		VALUES ($1, $2, $3)
	`, event.EventID, payload, order.CreatedAt)
	if err != nil {
		return uuid.Nil, fmt.Errorf("insert outbox event: %w", err)
	}

	return order.ID, tx.Commit(ctx)
}
