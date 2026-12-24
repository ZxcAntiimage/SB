import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { getProducts } from "@/entities/product/api/getProducts"
import type { Product } from "@/entities/product"

const catalog = getProducts()
export const types = [...new Set(catalog.map((p) => p.type))]
export type Range = [number, number]
function limits(field: "price" | "weight"): Range {
  const values = catalog.map((p) => p[field])
  return [Math.min(...values), Math.max(...values)]
}
export const prices = limits("price")
export const weights = limits("weight")
export const sorts = {
  default: "По умолчанию",
  cheap: "Сначала дешевле",
  expensive: "Сначала дороже",
  light: "Сначала легче",
  heavy: "Сначала тяжелее",
}
type Sort = keyof typeof sorts
const compare: Record<Sort, (a: Product, b: Product) => number> = {
  default: () => 0,
  cheap: (a, b) => a.price - b.price,
  expensive: (a, b) => b.price - a.price,
  light: (a, b) => a.weight - b.weight,
  heavy: (a, b) => b.weight - a.weight,
}
export type Ranges = { price: Range; weight: Range }
export const fullRange: Ranges = { price: prices, weight: weights }
export function changed(range: Range, base: Range) {
  return range[0] !== base[0] || range[1] !== base[1]
}
type Filters = Ranges & { q: string; categories: string[]; sort: Sort }
const defaults: Filters = {
  ...fullRange,
  q: "",
  categories: [],
  sort: "default",
}
function readRange(params: URLSearchParams, field: string, base: Range): Range {
  const [lo, hi] = base
  const [a, b] = [field + "Min", field + "Max"].map((k) =>
    Number(params.get(k) ?? NaN)
  )
  const start = Number.isFinite(a) ? Math.max(lo, Math.min(hi, a)) : lo
  const end = Number.isFinite(b) ? Math.max(lo, Math.min(hi, b)) : hi
  return start <= end ? [start, end] : base
}
function read(params: URLSearchParams): Filters {
  const sort = params.get("sort") as Sort
  const selected = params.getAll("category")
  if (params.get("categories") === "earrings") selected.push("Серьги")
  return {
    q: params.get("q")?.slice(0, 100) ?? "",
    categories: types.filter((t) => selected.includes(t)),
    sort: Object.hasOwn(sorts, sort) ? sort : "default",
    price: readRange(params, "price", prices),
    weight: readRange(params, "weight", weights),
  }
}
function urlFor(filters: Filters) {
  const url = new URL(location.href)
  const params = url.searchParams
  for (const key of ["q", "category", "categories", "sort"]) params.delete(key)
  for (const field of ["weight", "price"] as const) {
    for (const i of [0, 1] as const) {
      const key = field + (i === 0 ? "Min" : "Max")
      if (filters[field][i] === fullRange[field][i]) params.delete(key)
      else params.set(key, String(filters[field][i]))
    }
  }
  if (filters.q) params.set("q", filters.q)
  if (filters.sort !== "default") params.set("sort", filters.sort)
  filters.categories.forEach((c) => params.append("category", c))
  return url
}
const normalize = (text: string) =>
  text
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^\p{L}\p{N}]/gu, "")
export function selectProducts({
  q,
  categories,
  sort,
  price,
  weight,
}: Filters) {
  const query = normalize(q)
  return catalog
    .filter(
      (p) =>
        (!categories.length || categories.includes(p.type)) &&
        p.price >= price[0] &&
        p.price <= price[1] &&
        p.weight >= weight[0] &&
        p.weight <= weight[1] &&
        (!query ||
          [p.id, p.name, p.type].some((s) => normalize(s).includes(query)))
    )
    .sort(compare[sort])
}
export function useCatalogFilters() {
  const params = useSearchParams()
  const [filters, setFilters] = useState(() => read(params))
  function update(changes: Partial<Filters>) {
    const next = { ...filters, ...changes }
    setFilters(next)
    window.history.replaceState(null, "", urlFor(next))
  }
  return {
    filters,
    update,
    reset: () => update(defaults),
    products: selectProducts(filters),
  }
}
