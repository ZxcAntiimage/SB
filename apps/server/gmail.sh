#!/usr/bin/env bash
# Run from any directory. The credential stays out of project files and shell history.
set -euo pipefail
cd "$(dirname "$0")/../.."
read -r -s -p 'Введите пароль приложения Google для fasionergg@gmail.com (ввод скрыт): ' SMTP_PASS
printf '\n'
SMTP_PASS=${SMTP_PASS//[[:space:]]/}
if [[ ${#SMTP_PASS} != 16 ]]; then
  echo 'Ожидается пароль приложения Google из 16 символов.' >&2
  exit 1
fi
export SMTP_PASS
gmail_compose() {
  docker compose -f compose.yaml -f compose.gmail.yaml "$@"
}
gmail_compose build backend
echo 'Проверяю подключение и вход в Gmail без отправки письма…'
gmail_compose run --rm --no-deps backend check-smtp
gmail_compose up -d --wait backend
echo 'Gmail подключён. Отправьте новую заявку через корзину.'
