"use client"
import { useContext, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useDispatch, useSelector } from "react-redux"
import { purchased, quantity } from "@/features/basket/model/basketSlice"
import type { RootState } from "@/shared/lib/redux/store"
import { money, productPath } from "@/entities/product/model/types"
import { BasketReady } from "@/app/providers/StoreProvider"
export default function Basket() {
  const lines = useSelector((state: RootState) => state.basket),
    dispatch = useDispatch()
  const ready = useContext(BasketReady)
  const [pending, setPending] = useState(false),
    [message, setMessage] = useState("")
  const lock = useRef(false),
    attempt = useRef({ body: "", key: "" })
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (lock.current || !lines.length) return
    const form = event.currentTarget,
      data = new FormData(form)
    const name = String(data.get("name")).trim(),
      email = String(data.get("email")).trim(),
      phone = String(data.get("phone")).trim()
    if (
      !name ||
      !/^[+\d\s()\-]+$/.test(phone) ||
      !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))
    ) {
      setMessage("Проверьте имя и номер телефона (от 7 до 15 цифр).")
      return
    }
    const body = JSON.stringify({
      customer_name: name, customer_email: email, customer_phone: phone,
      consent: data.get("consent") === "on",
      items: lines.map(({ id, quantity, price }) => ({ sku: id, quantity, unit_price_kopecks: Math.round(price * 100) })),
    })
    lock.current = true
    setPending(true)
    setMessage("")
    try {
      if (attempt.current.body !== body)
        attempt.current = { body, key: crypto.randomUUID() }
      const response = await fetch(
        process.env.NEXT_PUBLIC_ORDERS_API_URL || "/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": attempt.current.key,
          },
          body,
          signal: AbortSignal.timeout(20000),
          redirect: "error",
        }
      )
      if (response.status === 422) {
        setMessage("Изделие недоступно или его цена изменилась. Удалите позицию и добавьте её заново из каталога.")
        return
      }
      if (!response.ok) throw new Error()
      const receipt = await response.json()
      if (typeof receipt?.order_id !== "string" || !receipt.order_id.trim())
        throw new Error()
      dispatch(purchased(lines))
      form.reset()
      attempt.current = { body: "", key: "" }
      setMessage("Заказ №" + receipt.order_id + " принят.")
    } catch {
      setMessage(
        "Не удалось подтвердить заказ. Корзина сохранена. Попробуйте ещё раз или свяжитесь с магазином."
      )
    } finally {
      lock.current = false
      setPending(false)
    }
  }
  if (!ready) return <p role="status">Загружаем корзину…</p>
  return (
    <>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      {!lines.length ? (
        <div className="panel">
          <h2>Корзина пуста</h2>
          <Link href="/catalog">Перейти в каталог →</Link>
        </div>
      ) : (
        <div className="split">
          <section>
            <h2>Ваши изделия</h2>
            {lines.map((row) => (
              <article className="basket-row" key={row.id}>
                <small>{row.id}</small>
                <h3>
                  <Link href={productPath(row.id)}>{row.name}</Link>
                </h3>
                <p>{money(row.price)} за шт.</p>
                <div className="tools">
                  <button
                    disabled={pending}
                    aria-label={"Уменьшить количество " + row.name}
                    onClick={() =>
                      dispatch(
                        quantity({ id: row.id, value: row.quantity - 1 })
                      )
                    }
                  >
                    −
                  </button>
                  {row.quantity}
                  <button
                    disabled={pending}
                    aria-label={"Увеличить количество " + row.name}
                    onClick={() =>
                      dispatch(
                        quantity({ id: row.id, value: row.quantity + 1 })
                      )
                    }
                  >
                    +
                  </button>
                  <button
                    className="subtle"
                    disabled={pending}
                    onClick={() => dispatch(quantity({ id: row.id, value: 0 }))}
                  >
                    Удалить
                  </button>
                  <b>{money(row.price * row.quantity)}</b>
                </div>
              </article>
            ))}
            <h2 className="total">
              Итого ·{" "}
              {money(
                lines.reduce((sum, row) => sum + row.price * row.quantity, 0)
              )}
            </h2>
          </section>
          <form onSubmit={submit} className="panel">
            <fieldset disabled={pending} className="fields">
              <h2>Оформить заказ</h2>
              <label>
                Имя
                <input
                  name="name"
                  required
                  maxLength={120}
                  autoComplete="name"
                />
              </label>
              <label>
                Электронная почта
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                />
              </label>
              <label>
                Телефон
                <input
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+7 (___) ___-__-__"
                />
              </label>
              <label className="consent">
                <input type="checkbox" name="consent" required />
                <span>
                  Соглашаюсь на обработку данных для оформления заказа по{" "}
                  <Link href="/privacy" target="_blank">
                    политике конфиденциальности
                  </Link>
                  .
                </span>
              </label>
              <button className="primary">
                {pending ? "Отправляем…" : "Отправить заказ"}
              </button>
            </fieldset>
          </form>
        </div>
      )}
    </>
  )
}
