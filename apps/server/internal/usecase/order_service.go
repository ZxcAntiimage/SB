package usecase

import (
	"backend/internal/domain"
	"context"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
)

type CreateOrderInput struct {
	IdempotencyKey string
	CustomerName   string
	CustomerEmail  string
	CustomerPhone  string
	Consent        bool
	Items          []domain.OrderItem
}

type OrderService struct {
	repo domain.OrderRepository
}

func NewOrderService(repo domain.OrderRepository) *OrderService {
	return &OrderService{repo: repo}
}

func (s *OrderService) CreateOrder(ctx context.Context, in CreateOrderInput) (uuid.UUID, error) {
	if !in.Consent {
		return uuid.Nil, domain.ErrConsentRequired
	}
	if strings.TrimSpace(in.CustomerName) == "" ||
		strings.TrimSpace(in.CustomerEmail) == "" ||
		strings.TrimSpace(in.CustomerPhone) == "" ||
		len(in.Items) == 0 {
		return uuid.Nil, domain.ErrInvalidInput
	}

	if len(in.Items) > 500 {
		return uuid.Nil, domain.ErrInvalidInput
	}
	for _, item := range in.Items {
		if strings.TrimSpace(item.SKU) == "" ||

			item.UnitPriceKopecks <= 0 ||
			item.Quantity <= 0 || item.Quantity > 100000 {
			return uuid.Nil, domain.ErrInvalidInput
		}

	}

	data, err := json.Marshal(in)
	if err != nil {
		return uuid.Nil, err
	}
	fingerprint := fmt.Sprintf("%x", sha256.Sum256(data))
	now := time.Now().UTC()
	orderID := uuid.New()

	order := domain.Order{
		ID:            orderID,
		CustomerName:  strings.TrimSpace(in.CustomerName),
		CustomerEmail: strings.TrimSpace(in.CustomerEmail),
		CustomerPhone: strings.TrimSpace(in.CustomerPhone),
		Consent:       in.Consent,
		Items:         in.Items,

		CreatedAt: now,
	}

	event := domain.OrderCreatedEvent{
		EventID:       uuid.New(),
		OrderID:       orderID,
		CustomerName:  order.CustomerName,
		CustomerEmail: order.CustomerEmail,
		CustomerPhone: order.CustomerPhone,
		Items:         order.Items,
		TotalKopecks:  order.TotalKopecks,
		CreatedAt:     now,
	}

	return s.repo.CreateWithOutbox(ctx, order, event, in.IdempotencyKey, fingerprint)
}
