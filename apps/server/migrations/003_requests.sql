CREATE TABLE IF NOT EXISTS order_requests (
    request_key text PRIMARY KEY,
    fingerprint text NOT NULL,
    order_id uuid NOT NULL REFERENCES orders(id) DEFERRABLE INITIALLY DEFERRED
);
