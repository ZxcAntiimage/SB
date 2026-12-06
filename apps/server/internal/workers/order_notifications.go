package workers

import (
	"backend/internal/domain"
	"context"
	"log/slog"
	"time"
)

type NotificationRepository interface {
	DeliverNextNotification(context.Context, domain.EmailSender) (bool, error)
}

func RunOrderNotifications(ctx context.Context, repo NotificationRepository, sender domain.EmailSender) {
	for ctx.Err() == nil {
		attemptCtx, cancel := context.WithTimeout(ctx, 15*time.Second)
		found, err := repo.DeliverNextNotification(attemptCtx, sender)
		cancel()
		if err != nil && ctx.Err() == nil {
			slog.Error("order notification failed", "err", err)
		}
		if found && err == nil {
			continue
		}

		select {
		case <-ctx.Done():
			return
		case <-time.After(500 * time.Millisecond):
		}
	}
}
