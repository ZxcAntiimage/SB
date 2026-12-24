"use client"
import { productPath } from "@/entities/product/model/types"
import { useRef, useState, type FormEvent } from "react"
import { useDispatch, useSelector } from "react-redux"
import Link from "next/link"
import Image from "next/image"
import { change, clear } from "@/features/basket/model/basketSlice"
import { getProduct, rub } from "@/entities/product/api/getProducts"
import type { RootState } from "@/shared/lib/store"

function mask(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^7([78]\d{10})$/, "$1")
  const d = (
    digits.length === 10 && !value.startsWith("+")
      ? digits
      : digits.replace(/^[78]/, "")
  ).slice(0, 10)
  if (!digits) return ""
  return (
    "+7" +
    (d ? " (" + d.slice(0, 3) : "") +
    (d.length > 3 ? ") " + d.slice(3, 6) : "") +
    (d.length > 6 ? "-" + d.slice(6, 8) : "") +
    (d.length > 8 ? "-" + d.slice(8) : "")
  )
}
export default function Basket() {
  const dispatch = useDispatch()
  const basket = useSelector((s: RootState) => s.basket)
  const items = Object.entries(basket).map(([id, quantity]) => ({
    id,
    quantity,
  }))
  const [phone, setPhone] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [number, setNumber] = useState<number>()
  const retry = useRef({ key: "", body: "" })
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get("name")).trim()
    if (!/^[\p{L}][\p{L} '’.-]{1,79}$/u.test(name)) {
      setError("Проверьте имя. Используйте буквы, пробелы, апостроф или дефис.")
      return
    }
    const body = JSON.stringify({
      name,
      phone: "+" + phone.replace(/\D/g, ""),
      email: data.get("email"),
      comment: data.get("comment"),
      items,
      consent: data.has("consent"),
      version: "v1",
    })
    setBusy(true)
    setError("")
    try {
      if (body !== retry.current.body)
        retry.current = { body, key: crypto.randomUUID() }
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": retry.current.key,
        },
        body,
        signal: AbortSignal.timeout(16000),
      })
      if (res.status === 422) {
        setError("Проверьте контакты и состав корзины.")
        return
      }
      if (!res.ok) {
        const messages: Record<number, string> = {
          400: "Проверьте данные заявки и повторите отправку.",
          403: "Запрос отклонён. Откройте корзину на сайте бутика и повторите отправку.",
          409: "Данные заявки изменились. Уточните у бутика, принят ли предыдущий запрос.",
          502: "Нет связи с сервисом заявок. Корзина сохранена. Повторите отправку позже.",
          503: "Временно не удаётся сохранить заявку. Повторите отправку позже.",
        }
        setError(
          messages[res.status] ||
            "Не удалось отправить заявку. Свяжитесь с бутиком."
        )
        return
      }
      const result = await res.json()
      if (!Number.isSafeInteger(result.id) || result.id < 1) throw Error()
      setNumber(result.id)
      dispatch(clear())
      retry.current = { body: "", key: "" }
    } catch {
      setError(
        "Не удалось подтвердить приём заявки. Повторите отправку или свяжитесь с бутиком."
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {!items.length ? (
        <div className="fields">
          <p role="status">
            {number
              ? "Заявка №" +
                number +
                " принята. Мы свяжемся с вами для уточнения деталей."
              : "В корзине пока нет украшений."}
          </p>
          <div>
            <Link className="primary" href="/catalog">
              Открыть каталог
            </Link>
          </div>
        </div>
      ) : (
        <div className="split">
          <section>
            <h2>Ваш выбор</h2>
            {items.map(({ id, quantity: q }) => {
              const p = getProduct(id)!
              const update = (n: number) => dispatch(change({ id, n }))
              return (
                <article className="basket-row" key={id}>
                  <Link href={productPath(id)}>
                    <Image src={p.image} width={80} height={95} alt="" />
                    <span>
                      {p.name}
                      <br />
                      <small>
                        {id} · {rub(p.price)}
                      </small>
                    </span>
                  </Link>
                  <div className="tools">
                    <button
                      disabled={busy || q === 1}
                      aria-label={"Уменьшить количество " + p.name}
                      onClick={() => update(q - 1)}
                    >
                      −
                    </button>
                    {q}
                    <button
                      disabled={busy || q === 20}
                      aria-label={"Увеличить количество " + p.name}
                      onClick={() => update(q + 1)}
                    >
                      +
                    </button>
                    <button disabled={busy} onClick={() => update(0)}>
                      Удалить
                    </button>
                    <b>{rub(q * p.price)}</b>
                  </div>
                </article>
              )
            })}
            <h2 className="total">
              Итого{" "}
              {rub(
                items.reduce(
                  (sum, i) => sum + i.quantity * getProduct(i.id)!.price,
                  0
                )
              )}
            </h2>
            <Link href="/terms">Доставка рассчитывается отдельно ↗</Link>
          </section>
          <form onSubmit={submit} className="panel">
            <fieldset disabled={busy} className="fields">
              <h2>Заявка на подбор</h2>
              <label>
                Имя
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                />
              </label>
              <label>
                Телефон
                <input
                  type="tel"
                  name="phone"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+7 (___) ___-__-__"
                  pattern={String.raw`\+7 \([3489][0-9]{2}\) [0-9]{3}-[0-9]{2}-[0-9]{2}`}
                  title="+7 (999) 123-45-67"
                  value={phone}
                  onPaste={(event) => {
                    event.preventDefault()
                    setPhone(mask(event.clipboardData.getData("text")))
                  }}
                  onFocus={() => setPhone(phone || "+7")}
                  onChange={(e) => setPhone(mask(e.target.value))}
                />
              </label>
              <label>
                Электронная почта
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  pattern=".+@.+[.].+"
                />
              </label>
              <label>
                Комментарий (необязательно)
                <textarea
                  rows={3}
                  name="comment"
                  maxLength={1000}
                  placeholder="Например, желаемый размер"
                />
              </label>
              <label className="consent">
                <input name="consent" type="checkbox" required />
                <span>
                  Даю{" "}
                  <Link target="_blank" href="/consent">
                    согласие на обработку персональных данных
                  </Link>
                </span>
              </label>
              <Link target="_blank" href="/privacy">
                Политика конфиденциальности ↗
              </Link>
              {error && <p role="alert">{error}</p>}
              <button className="primary">
                {busy ? "Отправляем…" : "Отправить заявку"}
              </button>
              <small>
                Без оплаты. Уточним наличие и условия по телефону или почте.
              </small>
            </fieldset>
          </form>
        </div>
      )}
    </>
  )
}
