"use client"
import { useRef, useState } from "react"
import {
  ArrowDownUp,
  Check,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"
import ProductCard from "@/entities/product/ui/ProductCard"
import { productPath } from "@/entities/product/model/types"
import { JsonLd, origin } from "@/lib/seo"
import {
  useCatalogFilters,
  types,
  sorts,
  prices,
  weights,
  changed,
  fullRange,
  selectProducts,
  type Range,
} from "@/features/filter-catalog/model/useCatalogFilters"
import "./catalog.css"

function Interval({
  label,
  unit,
  limits,
  value,
  onChange,
}: {
  label: string
  unit: string
  limits: Range
  value: Range
  onChange: (r: Range) => void
}) {
  const [min, max] = limits
  if (min === max) return null
  const [lo, hi] = value
  const bound = (i: number) =>
    Number.isFinite(value[i])
      ? Math.min(max, Math.max(min, value[i]))
      : limits[i]
  const pos = (n: number) => (100 * (n - min)) / (max - min) + "%"
  return (
    <fieldset className="interval">
      <legend>{label}</legend>
      <div className="bounds">
        {(["От", "До"] as const).map((text, i) => (
          <label key={text}>
            {text}
            <input
              aria-label={label + " " + text.toLowerCase()}
              type="number"
              step={unit === "₽" ? 1 : 0.1}
              min={i ? bound(0) : min}
              max={i ? max : bound(1)}
              value={Number.isFinite(value[i]) ? value[i] : ""}
              onChange={(event) => {
                const n = event.target.valueAsNumber
                onChange(i ? [lo, n] : [n, hi])
              }}
              required
            />
            {unit}
          </label>
        ))}
      </div>
      <div className="rail">
        <div
          style={{ left: pos(bound(0)), right: pos(max - bound(1) + min) }}
        />
        {["нижняя граница", "верхняя граница"].map((text, i) => (
          <input
            key={text}
            aria-label={label + ", " + text}
            type="range"
            min={min}
            max={max}
            step={unit === "₽" ? 1 : 0.1}
            value={bound(i)}
            style={{ zIndex: !i && lo === max ? 2 : 1 }}
            onChange={(event) => {
              const n = event.target.valueAsNumber
              onChange(
                i
                  ? [bound(0), Math.max(bound(0), n)]
                  : [Math.min(bound(1), n), bound(1)]
              )
            }}
          />
        ))}
      </div>
    </fieldset>
  )
}

export default function CatalogPage() {
  const { filters, products, update, reset } = useCatalogFilters()
  const { categories, q, price, weight, sort } = filters
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(fullRange)
  const priceActive = changed(price, prices),
    weightActive = changed(weight, weights)
  const count = Number(priceActive) + Number(weightActive)
  const valid = ([a, b]: Range, [lo, hi]: Range) => a >= lo && b <= hi && a <= b
  const ready = valid(draft.price, prices) && valid(draft.weight, weights)
  return (
    <div className="catalogue">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: origin + productPath(p.id),
            name: p.name,
          })),
        }}
      />
      <div className="cat-bar">
        <div className="cat-search">
          <Search size={20} />
          <input
            aria-label="Поиск по названию или артикулу"
            placeholder="Название или артикул"
            maxLength={100}
            value={q}
            onChange={(e) => update({ q: e.target.value })}
          />
          {q && (
            <button
              aria-label="Очистить поиск"
              onClick={() => update({ q: "" })}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <button
          className="glass-control"
          aria-haspopup="dialog"
          onClick={() => {
            setDraft({ price, weight })
            dialog.current?.showModal()
          }}
        >
          <SlidersHorizontal size={17} />
          Фильтры{count > 0 && <b>{count}</b>}
        </button>
        <label className="cat-sort">
          <ArrowDownUp size={17} />
          <select
            aria-label="Сортировка"
            value={sort}
            onChange={(e) => update({ sort: e.target.value as typeof sort })}
          >
            {Object.entries(sorts).map(([key, title]) => (
              <option key={key} value={key}>
                {title}
              </option>
            ))}
          </select>
          <ChevronDown size={16} />
        </label>
      </div>
      <div className="cat-types" role="group" aria-label="Вид изделия">
        <button
          aria-pressed={!categories.length}
          onClick={() => update({ categories: [] })}
        >
          Все изделия
        </button>
        {types.map((t) => {
          const active = categories.includes(t)
          return (
            <button
              key={t}
              aria-pressed={active}
              onClick={() =>
                update({
                  categories: active
                    ? categories.filter((c) => c !== t)
                    : [...categories, t],
                })
              }
            >
              {active && <Check size={15} />}
              {t}
            </button>
          )
        })}
      </div>
      <div className="cat-status">
        <span role="status">Найдено изделий · {products.length}</span>
        {priceActive && (
          <button onClick={() => update({ price: prices })}>
            {price.join(" – ")} ₽ <X size={15} />
          </button>
        )}
        {weightActive && (
          <button onClick={() => update({ weight: weights })}>
            {weight.join(" – ")} г <X size={15} />
          </button>
        )}
        {!!(q || categories.length || count || sort !== "default") && (
          <button className="cat-reset" onClick={reset}>
            Сбросить всё
          </button>
        )}
      </div>
      {products.length ? (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <section className="cat-empty">
          <h2>Украшений не найдено</h2>
          <p>Проверьте артикул или измените фильтры.</p>
          <button className="primary" onClick={reset}>
            Показать все изделия
          </button>
        </section>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="filter-title"
        className="filter-sheet"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (ready) {
              update(draft)
              dialog.current?.close()
            }
          }}
        >
          <header>
            <h2 id="filter-title">Фильтры</h2>
            <button
              aria-label="Закрыть"
              type="button"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </header>
          <Interval
            label="Цена"
            unit="₽"
            value={draft.price}
            limits={prices}
            onChange={(price) => setDraft({ ...draft, price })}
          />
          <Interval
            label="Вес"
            unit="г"
            value={draft.weight}
            limits={weights}
            onChange={(weight) => setDraft({ ...draft, weight })}
          />
          {!ready && (
            <p role="alert">
              Укажите границы в пределах каталога. Значение «От» должно быть не
              больше «До».
            </p>
          )}
          <button type="submit" className="primary" disabled={!ready}>
            Показать изделия · {selectProducts({ ...filters, ...draft }).length}
          </button>
          <button
            type="button"
            className="cat-reset"
            onClick={() => setDraft(fullRange)}
          >
            Сбросить цену и вес
          </button>
        </form>
      </dialog>
    </div>
  )
}
