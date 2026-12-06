"use client"
import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  Check,
  ChevronDown,
  SlidersHorizontal,
  X,
  ArrowRight,
} from "lucide-react"
import {
  catalogUrl,
  emptySelection,
  facets,
  facetLabels,
  matches,
  toggle,
  type FacetRow,
  type Selection,
} from "./filters"

function finish(value: string) {
  if (/позолот|золот/i.test(value)) return "gilt"
  if (/родир/i.test(value)) return "rhodium"
  return "silver"
}

function Form({
  rows,
  initial,
  onApply,
}: {
  rows: FacetRow[]
  initial: Selection
  onApply: (f: Selection) => void
}) {
  const [draft, setDraft] = useState(initial)
  const count = rows.filter((p) => matches(p, draft)).length
  const invalid = !!(draft.min && draft.max && +draft.min > +draft.max)
  return (
    <form
      className="atelier-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!invalid) onApply(draft)
      }}
    >
      {facets.map((key) => {
        const counts = new Map<string, number>()
        for (const row of rows)
          if (matches(row, draft, key))
            counts.set(row[key], (counts.get(row[key]) ?? 0) + 1)
        const values = [
          ...new Set([...rows.map((p) => p[key]), ...draft[key]]),
        ].sort((a, b) => a.localeCompare(b, "ru"))
        return (
          <details open key={key} className="facet-section">
            <summary>
              {facetLabels[key]}
              <ChevronDown size={15} />
            </summary>
            <div className={"options " + key}>
              {values.map((v) => {
                const checked = draft[key].includes(v)
                return (
                  <label key={v} className="option">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setDraft(toggle(draft, key, v))}
                    />
                    {key === "metal" ? (
                      <i aria-hidden className={"alloy " + finish(v)} />
                    ) : key === "category" ? (
                      <i aria-hidden className="tick">
                        <Check size={12} />
                      </i>
                    ) : null}
                    <span>{v}</span>
                    {key === "category" && <small>{counts.get(v) ?? 0}</small>}
                  </label>
                )
              })}
            </div>
          </details>
        )
      })}
      <details open className="facet-section">
        <summary>
          Цена, ₽<ChevronDown size={15} />
        </summary>
        <div className="budget">
          {(["min", "max"] as const).map((key) => (
            <label key={key}>
              {key === "min" ? "От" : "До"}
              <input
                type="number"
                min="0"
                step="any"
                value={draft[key]}
                placeholder="Любая"
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
        {invalid && (
          <p role="alert">Верхняя граница должна быть не ниже нижней.</p>
        )}
      </details>
      <div className="facet-actions">
        <button className="apply" disabled={invalid}>
          Показать изделия · {count}
          <ArrowRight size={16} />
        </button>
        <button
          className="clear"
          type="button"
          onClick={() => {
            setDraft(emptySelection())
            onApply(emptySelection())
          }}
        >
          Сбросить все
        </button>
      </div>
    </form>
  )
}

export function Filters({
  rows,
  initial,
}: {
  rows: FacetRow[]
  initial: Selection
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [opening, setOpening] = useState(0)
  const count =
    facets.reduce((n, k) => n + initial[k].length, 0) +
    Number(!!initial.min || !!initial.max)
  function apply(f: Selection) {
    dialog.current?.close()
    startTransition(() => router.push(catalogUrl(f), { scroll: false }))
  }
  return (
    <aside className="atelier-filters" aria-busy={pending}>
      <div className="desktop-facets">
        <h2>
          <SlidersHorizontal size={18} />
          Фильтры
        </h2>
        <Form initial={initial} rows={rows} onApply={apply} />
      </div>
      <button
        className="mobile-facets"
        onClick={() => {
          setOpening((v) => v + 1)
          dialog.current?.showModal()
        }}
      >
        <SlidersHorizontal size={16} />
        Фильтры{count > 0 && " · " + count}
      </button>
      <dialog
        className="filter-sheet"
        aria-label="Фильтры каталога"
        ref={dialog}
      >
        <header>
          <h2>Фильтры</h2>
          <button
            aria-label="Закрыть фильтры"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </header>
        <Form key={opening} initial={initial} rows={rows} onApply={apply} />
      </dialog>
    </aside>
  )
}
