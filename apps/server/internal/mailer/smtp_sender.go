package mailer

import (
	"backend/internal/domain"
	"context"
	"crypto/tls"
	"fmt"
	"net"
	"net/smtp"
	"strings"
)

type Config struct {
	Host     string
	Port     string
	Username string
	Password string
	From     string
	ToOwner  string
}

type SMTPSender struct {
	cfg Config
}

func NewSMTPSender(cfg Config) *SMTPSender {
	return &SMTPSender{cfg: cfg}
}

func formatRub(kopecks int64) string {
	rub := kopecks / 100
	kop := kopecks % 100
	return fmt.Sprintf("%d,%02d ₽", rub, kop)
}

func (s *SMTPSender) SendOrderNotification(ctx context.Context, ev domain.OrderCreatedEvent) error {
	var b strings.Builder
	fmt.Fprintf(&b, "Новый заказ #%s\n\n", ev.OrderID)
	fmt.Fprintf(&b, "Имя: %s\n", ev.CustomerName)
	fmt.Fprintf(&b, "Email: %s\n", ev.CustomerEmail)
	fmt.Fprintf(&b, "Телефон: %s\n\n", ev.CustomerPhone)
	b.WriteString("Товары:\n")
	for _, item := range ev.Items {
		lineTotal := item.UnitPriceKopecks * int64(item.Quantity)
		fmt.Fprintf(&b, "- [%s] %s — %d шт. × %s = %s\n",
			item.SKU, item.Title, item.Quantity, formatRub(item.UnitPriceKopecks), formatRub(lineTotal))
	}
	fmt.Fprintf(&b, "\nИтого: %s\n", formatRub(ev.TotalKopecks))

	subject := fmt.Sprintf("Новый заказ #%s на %s", ev.OrderID.String()[:8], formatRub(ev.TotalKopecks))
	msg := []byte(strings.Join([]string{
		"From: " + s.cfg.From,
		"To: " + s.cfg.ToOwner,
		"Subject: " + subject,
		"MIME-Version: 1.0",
		`Content-Type: text/plain; charset="UTF-8"`,
		"",
		b.String(),
	}, "\r\n"))

	addr := net.JoinHostPort(s.cfg.Host, s.cfg.Port)
	dialer := net.Dialer{}
	conn, err := dialer.DialContext(ctx, "tcp", addr)
	if err != nil {
		return err
	}
	defer conn.Close()
	stop := context.AfterFunc(ctx, func() { _ = conn.Close() })
	defer stop()

	client, err := smtp.NewClient(conn, s.cfg.Host)
	if err != nil {
		return err
	}
	if ok, _ := client.Extension("STARTTLS"); ok {
		if err := client.StartTLS(&tls.Config{ServerName: s.cfg.Host, MinVersion: tls.VersionTLS12}); err != nil {
			return err
		}
	}
	if s.cfg.Username != "" {
		auth := smtp.PlainAuth("", s.cfg.Username, s.cfg.Password, s.cfg.Host)
		if err := client.Auth(auth); err != nil {
			return err
		}
	}
	if err := client.Mail(s.cfg.From); err != nil {
		return err
	}
	if err := client.Rcpt(s.cfg.ToOwner); err != nil {
		return err
	}
	data, err := client.Data()
	if err != nil {
		return err
	}
	if _, err := data.Write(msg); err != nil {
		return err
	}
	return data.Close()
}
