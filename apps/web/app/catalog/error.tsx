"use client"
import { Shop } from "@/components/Shop"
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Shop title="Каталог недоступен">
      <p>Не удалось получить данные магазина.</p>
      <button className="primary" onClick={reset}>
        Попробовать ещё раз
      </button>
    </Shop>
  )
}
