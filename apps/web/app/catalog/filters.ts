import type { Product } from "@/entities/product/model/types"

export const facets = ["category", "metal", "stone"] as const
export type Facet = (typeof facets)[number]
export type Selection = Record<Facet, string[]> & { min: string; max: string }
export type FacetRow = Pick<Product, Facet | "price">
export type Query = Record<string, string | string[] | undefined>
export const emptySelection = (): Selection => ({
  category: [],
  metal: [],
  stone: [],
  min: "",
  max: "",
})

export function readFilters(q: Query) {
  const selected = emptySelection()
  for (const key of facets)
    selected[key] = [...new Set([q[key] ?? []].flat().filter(Boolean))]
  if (!selected.category.length && q.categories === "earrings")
    selected.category = ["Серьги"]
  if (!selected.category.length && q.categories === "crosses")
    selected.category = ["Кресты"]
  if (!selected.stone.length && q.categories === "cubic-zirconia")
    selected.stone = ["Фианит"]
  for (const key of ["min", "max"] as const) {
    const v = q[key]
    if (
      typeof v === "string" &&
      v.trim() &&
      Number.isFinite(Number(v)) &&
      Number(v) >= 0
    )
      selected[key] = v
  }
  return selected
}

export function matches(row: FacetRow, f: Selection, except?: Facet) {
  return (
    facets.every(
      (key) => key === except || !f[key].length || f[key].includes(row[key])
    ) &&
    (!f.min || row.price >= Number(f.min)) &&
    (!f.max || row.price <= Number(f.max))
  )
}

export function catalogUrl(f: Selection, page = 1) {
  const q = new URLSearchParams()
  for (const key of facets) for (const value of f[key]) q.append(key, value)
  if (f.min) q.set("min", f.min)
  if (f.max) q.set("max", f.max)
  if (page > 1) q.set("page", String(page))
  return "/catalog" + (q.size ? "?" + q : "")
}
export function toggle(f: Selection, key: Facet, value: string): Selection {
  return {
    ...f,
    [key]: f[key].includes(value)
      ? f[key].filter((v) => v !== value)
      : [...f[key], value],
  }
}
export const facetLabels = {
  category: "Категория",
  metal: "Металл",
  stone: "Вставка",
}
