# Сервер Silver Boutique на Go

Эта инструкция рассчитана на Linux, Bash и Docker Compose. Начните с раздела 1. Для обычной работы сайта устанавливать Go на компьютер не требуется. Раздел 6 пригодится, когда захотите менять и отлаживать Go-код самостоятельно.

## 1. Запуск из папки apps/server

Откройте терминал в папке с этим README. Если вы в корне проекта, сначала выполните `cd apps/server`. Проверьте Docker и запустите магазин.

```bash
docker compose version
docker info >/dev/null
docker compose up -d --build
docker compose ps -a
```

Команды запускают сервисы в фоне. В папке apps/server лежит docker-compose.yml, который подключает общий ../../compose.yaml. При первом запуске образы загружаются несколько минут. Если Docker недоступен, запустите Docker Desktop и проверьте `docker info` повторно.

| Сервис | Что делает | Признак готовности |
|---|---|---|
| postgres | Хранит заявки и позиции | healthy |
| migrate | Создаёт таблицы и добавляет поля | Exited (0) означает успех |
| backend | Проверяет заявки, записывает в БД, отправляет уведомления | healthy |
| mailpit | Перехватывает тестовую почту | http://localhost:8025 |
| web | Запускает Next.js в Docker | http://localhost:3000 |

Проверьте доступ к Go с вашего компьютера и соединение с почтовым сервером.

```bash
curl -i http://127.0.0.1:8080/healthz
docker compose exec -T backend /api check-smtp
```

Первая команда должна вернуть HTTP 200 с пустым телом, вторая — SMTP check OK и имя почтового сервера. Проверка не отправляет письмо.

## 2. Отправка первой заявки

1. Откройте [каталог](http://localhost:3000/catalog), выберите украшение и нажмите «Добавить в корзину», затем «Перейти в корзину».
2. Для теста используйте вымышленные контакты, например Анна, +7 (999) 123-45-67 и anna@example.org. Отметьте согласие и отправьте заявку.
3. Запишите номер заявки. Номер означает, что данные сохранены. Отправка уведомления идёт отдельно.
4. Через несколько секунд откройте [Mailpit](http://localhost:8025). В письме Silver Boutique #номер должны быть контакты и позиции. Mailpit хранит локальную копию и не пересылает её в Gmail.
5. Email в форме принадлежит покупателю. Получатель уведомления магазина задаётся через ORDER_NOTIFY_EMAIL. Автоматического письма покупателю нет.

### Если вы разрабатываете фронтенд на localhost:3001

Контейнер web использует адрес http://backend:8080 внутри Docker. Отдельно запущенный Next.js использует http://127.0.0.1:8080. Docker публикует порт Go только на вашем компьютере. Если вы уже видите сайт на 3001, новый процесс Next.js запускать не нужно.

Для запуска только серверной части из apps/server выполните

```bash
docker compose up -d --build backend
docker compose port backend 8080
```

Ожидаемый адрес — 127.0.0.1:8080. Если в ../web/.env.local задан BACKEND_URL, проверьте, что там стоит `BACKEND_URL=http://127.0.0.1:8080`. Удалите старое значение или замените его. После правок окружения перезапустите Next.js. Не указывайте адрес сайта или путь /api/orders.

Чтобы запустить dev-сервер с нуля, во втором терминале из корня проекта с Node.js 24 и pnpm выполните

```bash
pnpm install --frozen-lockfile
pnpm --filter web dev --port 3001
```

Откройте http://localhost:3001/catalog. Браузер хранит корзины для 3000 и 3001 отдельно. Оба сайта работают с одной базой. Меняйте режим почты после запуска контейнеров, как описано ниже.

## 3. Реальные уведомления на fasionergg@gmail.com

1. Войдите в Google под аккаунтом fasionergg@gmail.com и включите двухэтапную аутентификацию.
2. Создайте [пароль приложения](https://myaccount.google.com/apppasswords) с названием Silver Boutique. Нужен отдельный 16-символьный код. Основной пароль, код из SMS и пароль PostgreSQL не подходят. Если пункта нет, проверьте [ограничения Google](https://support.google.com/accounts/answer/185833?hl=ru).
3. Проверьте очередь по разделу 4. После переключения ожидающие письма могут уйти через новый SMTP. Уже принятые Mailpit уведомления повторно не отправляются.
4. Из папки apps/server запустите

```bash
bash gmail.sh
```

5. Вставьте код в терминал и нажмите Enter. Ввод скрыт, пробелы будут удалены. Не отправляйте пароль в чат. Скрипт проверит подключение с STARTTLS на порту 587 и вход в аккаунт. Если вход не удался, переключения не будет.
6. Дождитесь сообщения «Gmail подключён». Повторите `docker compose exec -T backend /api check-smtp`. Теперь в ответе должно быть smtp.gmail.com.
7. Создайте **новую** тестовую заявку. Проверьте входящие, «Все письма» и спам. Отправитель и получатель совпадают. Сверьте номер с логом из раздела 4.

По умолчанию в Gmail уходит только уведомление с номером. Чтобы проверить полное письмо с вымышленными контактами, используйте `GMAIL_DETAILS=true bash gmail.sh`. Перед включением полной пересылки реальных данных проверьте основания обработки, документы и трансграничную передачу по [корневой инструкции](../../README.md).

Скрипт передаёт пароль через окружение контейнера, в проект он его не записывает. Пользователи с доступом к Docker могут прочитать окружение контейнера. Не публикуйте вывод docker inspect и не отправляйте содержимое .env. Для обычного перезапуска с текущими настройками используйте `docker compose restart backend`. После пересоздания контейнера обычной командой `docker compose up` снова включается базовая конфигурация Mailpit. Для Gmail повторите `bash gmail.sh`. Для постоянной настройки через .env и compose.gmail.yaml см. [корневой README](../../README.md).

## 4. Как найти заявку и проверить доставку

Из apps/server откройте логи. Для выхода из просмотра нажмите Ctrl+C.

```bash
docker compose logs --tail=50 -f backend
```

Строка accepted by SMTP host означает, что почтовый сервер принял сообщение. Это не гарантирует доставку во входящие. При сбое заявка остаётся в базе, следующая попытка запланирована примерно через две минуты. Отправлять форму заново после получения номера не нужно.

Откройте консоль PostgreSQL.

```bash
docker compose exec postgres psql -U shop -d orders
```

Вставьте запросы по одному. В двух последних замените 1 на номер заявки. Контакты просматривайте только в приватном терминале.

```sql
SELECT id, created_at, total_amount, notified_at, retry_at
FROM orders ORDER BY id DESC LIMIT 10;

SELECT customer_name, customer_phone, customer_email, comment
FROM orders WHERE id = 1;

SELECT sku, product_name, quantity, unit_price
FROM order_items WHERE order_id = 1;
\q
```

Пустое notified_at означает, что подтверждения SMTP пока нет. При заполненном notified_at поле retry_at можно игнорировать.

## 5. Как работает код

1. В apps/web/app/api/orders/route.ts Next.js получает POST от корзины и передаёт JSON и Idempotency-Key в Go.
2. cmd/main.go запускает HTTP-сервер. internal/database/database.go подключается к PostgreSQL через пул pgx. Товары загружаются из ../web/lib/catalog.json в память по артикулу.
3. Обработчик order ограничивает тело запроса 16 КиБ и отклоняет неизвестные поля. Метод Validate в internal/models/types.go проверяет контакты, согласие, количество и артикулы. Стоимость сервер вычисляет сам.
4. Метод save записывает заказ и все позиции одной транзакцией. Повтор запроса с прежним ключом и тем же телом возвращает исходный номер. Изменённое тело с прежним ключом даёт HTTP 409.
5. В cmd/mail.go горутина notify получает из базы ожидающую заявку. Метод next резервирует её, deliver работает с SMTP, затем next записывает время приёма письма.
6. В internal/migrations лежат SQL-файлы. 001_init.sql создаёт таблицы на пустой базе, 002_requests.sql добавляет поля для очереди, согласия и повторных запросов. При запуске через Docker их применяет migrate.

## 6. Как запустить Go напрямую для разработки

Это отдельный вариант с тестовой БД и Mailpit. Используйте Go 1.27.4 и Bash. Чтобы не занимать порт Docker-версии, запустите Go на 18080. Из apps/server один раз создайте контейнеры с вымышленным паролем только для локальных тестов.

```bash
go version
docker run -d --name sb-go-db -e POSTGRES_PASSWORD=dev-only -p 127.0.0.1:55432:5432 postgres:16-alpine
until docker exec sb-go-db pg_isready -h 127.0.0.1 -U postgres; do sleep 1; done
docker exec -i sb-go-db psql -U postgres -v ON_ERROR_STOP=1 < internal/migrations/001_init.sql
docker exec -i sb-go-db psql -U postgres -v ON_ERROR_STOP=1 < internal/migrations/002_requests.sql
docker run -d --name sb-go-mail -p 127.0.0.1:11025:1025 -p 127.0.0.1:18025:8025 axllent/mailpit:v1.27
```

Далее в этом же терминале задайте окружение, проверьте код и запустите сервер. Go читает переменные процесса. Файл config/.env автоматически не загружается.

```bash
export DATABASE_URL='postgres://postgres:dev-only@127.0.0.1:55432/postgres?sslmode=disable'
export HTTP_ADDR=127.0.0.1:18080
export SMTP_HOST=127.0.0.1 SMTP_PORT=11025 MAIL_DETAILS=true
go mod download
TEST_DATABASE_URL="$DATABASE_URL" go test -count=1 -v ./...
go vet ./...
go run ./cmd check-smtp
go run ./cmd
```

Тест с TEST_DATABASE_URL создаёт и удаляет пробную запись. Используйте только тестовую БД. Оставьте сервер работающим и откройте второй терминал. Запрос ниже создаст одну тестовую заявку.

```bash
curl -i http://127.0.0.1:18080/healthz
curl -i http://127.0.0.1:18080/api/orders \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: demo-local-000001' \
  -d '{"name":"Анна","phone":"+79991234567","email":"anna@example.org","comment":"Проверка","consent":true,"version":"v1","items":[{"id":"БП-006","quantity":1}]}'
```

Ответ должен содержать id. Проверьте письмо на http://localhost:18025. Для связи с этим экземпляром Go временно задайте BACKEND_URL=http://127.0.0.1:18080 в ../web/.env.local и перезапустите dev-сервер. Когда вернётесь к Docker, восстановите порт 8080.

Остановите Go сочетанием Ctrl+C, затем выполните `docker stop sb-go-db sb-go-mail`. В следующий раз достаточно `docker start sb-go-db sb-go-mail`, команд export и `go run ./cmd`. После изменения кода перезапускайте Go.

## 7. Если что-то пошло не так

| Симптом | Что проверить |
|---|---|
| На 3001 ошибка 502 | Проверьте /healthz, BACKEND_URL и docker compose port backend 8080. Для старого контейнера выполните docker compose up -d --build backend, затем при необходимости снова подключите Gmail. |
| Порт 8080 занят | Проверьте ss -ltnp. Не запускайте два экземпляра Go на одном порту. |
| HTTP 400 или 422 | Проверьте JSON, формат телефона +7 и десять цифр, email, согласие, артикул и количество. |
| HTTP 503 | Проверьте docker compose logs postgres migrate backend и доступность БД. |
| SMTP 535 | Проверьте аккаунт и пароль приложения, при необходимости создайте новый. |
| connection or timeout | Проверьте сеть и доступность исходящего TCP 587 из Docker. |
| Есть номер, но в Gmail пусто | Проверьте /api check-smtp внутри контейнера, notified_at, Mailpit и лог backend. |
| Нужна остановка | docker compose stop останавливает сервисы, docker compose start запускает существующие контейнеры. |

Не используйте `docker compose down -v` для исправления ошибок. Эта команда удаляет том с заявками.
