package domain

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
)

var (
	ErrProductChanged  = errors.New("product changed")
	ErrInvalidInput    = errors.New("invalid order input")
	ErrConsentRequired = errors.New("privacy consent is required")
	ErrDuplicateOrder  = errors.New("duplicate order request")
)

type OrderItem struct {
	SKU              string `json:"sku"`
	Title            string `json:"title"`
	UnitPriceKopecks int64  `json:"unit_price_kopecks"`
	Quantity         int    `json:"quantity"`
}

type Order struct {
	ID            uuid.UUID
	CustomerName  string
	CustomerEmail string
	CustomerPhone string
	Consent       bool
	Items         []OrderItem
	TotalKopecks  int64
	CreatedAt     time.Time
}

type OrderCreatedEvent struct {
	EventID       uuid.UUID   `json:"event_id"`
	OrderID       uuid.UUID   `json:"order_id"`
	CustomerName  string      `json:"customer_name"`
	CustomerEmail string      `json:"customer_email"`
	CustomerPhone string      `json:"customer_phone"`
	Items         []OrderItem `json:"items"`
	TotalKopecks  int64       `json:"total_kopecks"`
	CreatedAt     time.Time   `json:"created_at"`
}

type OrderRepository interface {
	CreateWithOutbox(ctx context.Context, order Order, event OrderCreatedEvent, key, fingerprint string) (uuid.UUID, error)
}

type EmailSender interface {
	SendOrderNotification(ctx context.Context, order OrderCreatedEvent) error
}
