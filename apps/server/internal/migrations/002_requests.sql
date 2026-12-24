ALTER TABLE orders
 ADD COLUMN IF NOT EXISTS request_key text UNIQUE,
 ADD COLUMN IF NOT EXISTS fingerprint bytea,
 ADD COLUMN IF NOT EXISTS consent_version text,
 ADD COLUMN IF NOT EXISTS notified_at timestamptz,
 ADD COLUMN IF NOT EXISTS retry_at timestamptz DEFAULT now();
