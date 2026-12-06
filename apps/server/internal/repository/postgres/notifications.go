package postgres

import (
	"backend/internal/domain"
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func (r *OrderRepo) DeliverNextNotification(ctx context.Context, sender domain.EmailSender) (bool, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return false, err
	}
	defer tx.Rollback(context.Background())

	var id uuid.UUID
	var payload []byte
	err = tx.QueryRow(ctx, `
		SELECT id, payload FROM outbox_events
		WHERE next_attempt_at <= NOW()
		ORDER BY next_attempt_at, created_at
		LIMIT 1 FOR UPDATE SKIP LOCKED
	`).Scan(&id, &payload)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}

	var event domain.OrderCreatedEvent
	deliveryErr := json.Unmarshal(payload, &event)
	if deliveryErr == nil {
		deliveryErr = sender.SendOrderNotification(ctx, event)
	}
	if deliveryErr != nil {
		_, err = tx.Exec(ctx, `
			UPDATE outbox_events SET next_attempt_at = clock_timestamp() + INTERVAL '30 seconds'
			WHERE id = $1
		`, id)
		if err == nil {
			err = tx.Commit(ctx)
		}
		return true, fmt.Errorf("notification %s: %w", id, errors.Join(deliveryErr, err))
	}

	_, err = tx.Exec(ctx, `UPDATE outbox_events SET next_attempt_at = NULL WHERE id = $1`, id)
	if err != nil {
		return true, err
	}
	return true, tx.Commit(ctx)
}
