package main

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"github.com/jackc/pgx/v5"
	"log"
	"net"
	"net/smtp"
	"net/textproto"
	"os"
	"time"
)

func (s server) notify() {
	for {
		id, err := s.next()
		if err != nil {
			if err != pgx.ErrNoRows {
				log.Printf("order %d: retry pending (%s)", id, failureReason(err))
			}
			time.Sleep(4 * time.Second)
		}
	}
}
func (s server) next() (int64, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 25*time.Second)
	defer cancel()
	var id int64
	var body string
	err := s.pool.QueryRow(ctx, `UPDATE orders SET retry_at=now()+interval '2 minutes'
 WHERE id=(SELECT id FROM orders WHERE request_key IS NOT NULL AND notified_at IS NULL AND retry_at<=now() ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED)
 RETURNING id,concat_ws(chr(10),customer_name,customer_phone,customer_email,comment,
 (SELECT string_agg(concat(sku,' ',product_name,' × ',quantity,' по ',unit_price,' ₽'),chr(10)) FROM order_items WHERE order_id=orders.id),
 concat('Итого ',total_amount,' ₽'))`).Scan(&id, &body)
	if err != nil {
		return id, err
	}
	if os.Getenv("MAIL_DETAILS") != "true" {
		body = "В базе магазина новая заявка."
	}
	if err = deliver(ctx, id, body); err != nil {
		return id, err
	}
	log.Printf("order %d accepted by SMTP host %s", id, env("SMTP_HOST", "127.0.0.1"))
	_, err = s.pool.Exec(ctx, "UPDATE orders SET notified_at=now() WHERE id=$1", id)
	return id, err
}

// Do not log raw SMTP replies, which can include addresses or message content.
func failureReason(err error) string {
	var reply *textproto.Error
	if errors.As(err, &reply) {
		return fmt.Sprintf("SMTP %d", reply.Code)
	}
	var network net.Error
	if errors.As(err, &network) {
		return "connection or timeout"
	}
	return "check database, TLS and SMTP settings"
}

// With id=0, check connection, STARTTLS and authentication without sending mail.
func deliver(ctx context.Context, id int64, body string) error {
	host := env("SMTP_HOST", "127.0.0.1")
	from, to := env("SMTP_FROM", "shop@example.test"), env("ORDER_NOTIFY_EMAIL", "fasionergg@gmail.com")
	conn, err := (&net.Dialer{Timeout: 5 * time.Second}).DialContext(ctx, "tcp", net.JoinHostPort(host, env("SMTP_PORT", "1025")))
	if err != nil {
		return err
	}
	defer conn.Close()
	conn.SetDeadline(time.Now().Add(15 * time.Second))
	c, err := smtp.NewClient(conn, host)
	if err != nil {
		return err
	}
	if host != "mailpit" && host != "127.0.0.1" {
		if err = c.StartTLS(&tls.Config{ServerName: host, MinVersion: tls.VersionTLS12}); err != nil {
			return err
		}
	}
	if user := os.Getenv("SMTP_USER"); user != "" {
		if err = c.Auth(smtp.PlainAuth("", user, os.Getenv("SMTP_PASS"), host)); err != nil {
			return err
		}
	}
	if id == 0 {
		return c.Quit()
	}
	if err = c.Mail(from); err != nil {
		return err
	}
	if err = c.Rcpt(to); err != nil {
		return err
	}
	w, err := c.Data()
	if err != nil {
		return err
	}
	if _, err = fmt.Fprintf(w, "From: %s\r\nTo: %s\r\nSubject: Silver Boutique #%d\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n%s\r\n", from, to, id, body); err != nil {
		return err
	}
	return w.Close()
}
