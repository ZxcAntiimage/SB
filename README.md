# Silver Boutique

Ювелирный магазин на Next.js и Go. Каталог, карточки и sitemap читают товары из PostgreSQL через Go API. Корзина отправляет заказ через тот же адрес сайта. Go сверяет артикулы и цены с каталогом, записывает заказ и событие в одной транзакции. Обработчик Kafka отправляет уведомление магазину.

## Запуск на компьютере

Установите и запустите Docker Desktop либо Docker Engine с плагином Docker Compose v2. Распакуйте архив, откройте терминал в папке `project` рядом с `compose.yaml` и выполните:

```sh
docker compose up --build -d
docker compose ps -a
```

Для настроек по умолчанию файл .env не нужен. При первом запуске нужен интернет для загрузки образов и зависимостей. Дождитесь запуска web. Сервис migrate должен завершиться с кодом 0. Каталог стартует с 200 демотоварами.

- Магазин: http://localhost:3000
- Каталог: http://localhost:3000/catalog
- Тестовые письма: http://localhost:8025

Откройте карточку, добавьте изделие, заполните форму и отправьте заказ. Магазин покажет номер заказа, а через несколько секунд в Mailpit появится письмо с тем же номером. По умолчанию доставка письма ограничена локальным Mailpit.

## Управление

```sh
docker compose logs -f web backend
docker compose logs migrate kafka
docker compose down
docker compose up -d
```

Обычная остановка сохраняет заказы и товары в томе postgres_data. После изменения исходников повторите `docker compose up --build -d`. Просмотреть последние заказы:

```sh
docker compose exec postgres psql -U shop -d orders -c "SELECT id, total_kopecks, created_at FROM orders ORDER BY created_at DESC LIMIT 5"
```

## Настройка

При необходимости скопируйте корневой .env.example в .env. NEXT_PUBLIC_SITE_URL задаёт адрес сайта для метаданных и sitemap до сборки. POSTGRES_PASSWORD применяется при создании базы на пустом томе. Для реальной отправки писем укажите SMTP_HOST, SMTP_PORT (STARTTLS, обычно 587), SMTP_USER, SMTP_PASS, SMTP_FROM и ORDER_NOTIFY_EMAIL. Затем повторите команду запуска. Данные почтового аккаунта берутся из окружения контейнера backend.

## API и данные

- GET /api/products на внутреннем Go-сервисе возвращает массив изделий с ценами в рублях и фотографиями в images.
- POST /api/orders на сайте проксируется в Go. Поля customer_name, customer_email, customer_phone, consent и items передаются в JSON. Каждая позиция содержит sku, quantity и показанную покупателю цену unit_price_kopecks. Go сверяет цену и берёт название из таблицы products. При изменении цены заказ отклоняется, корзина сохраняется.
- Успех возвращает HTTP 201, order_id и status=accepted. Повтор того же запроса с тем же Idempotency-Key возвращает тот же номер. Использование ключа с другим содержимым возвращает 409.
- SQL в apps/server/migrations создаёт схему. Начальные товары добавляются по уникальному артикулу. Рабочие цены хранятся целыми копейками. Внешние порты опубликованы только для магазина и Mailpit на localhost.
