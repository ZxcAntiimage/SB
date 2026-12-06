package httphandler

import (
	"backend/internal/domain"
	"backend/internal/usecase"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
)

type OrderHandler struct {
	service *usecase.OrderService
}

func NewOrderHandler(service *usecase.OrderService) *OrderHandler {
	return &OrderHandler{service: service}
}

func (h *OrderHandler) RegisterRoutes(r chi.Router) {
	r.Post("/api/orders", h.CreateOrder)
}

type createOrderRequest struct {
	CustomerName  string             `json:"customer_name"`
	CustomerEmail string             `json:"customer_email"`
	CustomerPhone string             `json:"customer_phone"`
	Consent       bool               `json:"consent"`
	Items         []domain.OrderItem `json:"items"`
}

func (h *OrderHandler) CreateOrder(w http.ResponseWriter, r *http.Request) {
	var req createOrderRequest
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 65536)).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	idemKey := r.Header.Get("Idempotency-Key")
	if len(idemKey) > 160 {
        writeJSON(w,400,map[string]string{"error":"invalid idempotency key"})
        return
    }

	orderID, err := h.service.CreateOrder(r.Context(), usecase.CreateOrderInput{
		IdempotencyKey: idemKey,
		CustomerName:   req.CustomerName,
		CustomerEmail:  req.CustomerEmail,
		CustomerPhone:  req.CustomerPhone,
		Consent:        req.Consent,
		Items:          req.Items,
	})
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrInvalidInput), errors.Is(err, domain.ErrConsentRequired):
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		case errors.Is(err, domain.ErrProductChanged):
            writeJSON(w, http.StatusUnprocessableEntity,map[string]string{"error":"catalog item unavailable or price changed"})
        case errors.Is(err, domain.ErrDuplicateOrder):
			writeJSON(w, http.StatusConflict, map[string]string{"error": err.Error()})
		default:
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "internal server error"})
		}
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"order_id": orderID,
		"status":   "accepted",
	})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}
