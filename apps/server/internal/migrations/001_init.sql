BEGIN;

-- Категории (Подвески, Серьги и т.д.)
CREATE TABLE categories (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(150) NOT NULL,
    slug       VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Товары (напрямую отражают колонки из таблицы каталога)
CREATE TABLE products (
    id               BIGSERIAL PRIMARY KEY,
    category_id      BIGINT REFERENCES categories(id) ON DELETE SET NULL,
    sku              VARCHAR(100) NOT NULL UNIQUE, -- Артикул (БП-006)
    name             VARCHAR(255) NOT NULL,         -- Наименование изделий
    description      TEXT,                          -- Описание
    image_url        TEXT,                          -- Фото (ссылка)
    weight_grams     NUMERIC(8, 2),                 -- Вес (в гр)
    coating          VARCHAR(100),                  -- Гальваническое покрытие (Родий)
    price            NUMERIC(12, 2) CHECK (price >= 0), -- Цена (может быть NULL)
    in_stock         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_coating ON products(coating);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_weight ON products(weight_grams);

-- Заказы
CREATE TABLE orders (
    id               BIGSERIAL PRIMARY KEY,
    customer_name    VARCHAR(200) NOT NULL,
    customer_phone   VARCHAR(50),
    customer_email   VARCHAR(255),
    shipping_address TEXT,
    status           VARCHAR(32) NOT NULL DEFAULT 'new',
    total_amount     NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    comment          TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Позиции заказа
CREATE TABLE order_items (
    id           BIGSERIAL PRIMARY KEY,
    order_id     BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id   BIGINT REFERENCES products(id) ON DELETE SET NULL,
    sku          VARCHAR(100) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    unit_price   NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    quantity     INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

COMMIT;