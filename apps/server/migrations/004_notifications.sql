ALTER TABLE outbox_events ALTER COLUMN topic SET DEFAULT 'order.email';
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS next_attempt_at TIMESTAMPTZ;

UPDATE outbox_events AS event
SET next_attempt_at = NOW()
WHERE NOT EXISTS (
    SELECT 1 FROM processed_events WHERE event_id = event.id
);

ALTER TABLE outbox_events ALTER COLUMN next_attempt_at SET DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_outbox_next_attempt
    ON outbox_events (next_attempt_at, created_at)
    WHERE next_attempt_at IS NOT NULL;
