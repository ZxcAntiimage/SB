import { cache } from "react"

import type { Product } from "../model/types"

function validProduct(p: unknown): p is Product {
  if (!p || typeof p !== "object") return false
  const row = p as Record<string, unknown>
  return (
    ["id", "name", "category", "metal", "stone", "description"].every(
      (key) => typeof row[key] === "string" && String(row[key]).trim()
    ) &&
    typeof row.price === "number" &&
    Number.isFinite(row.price) &&
    row.price >= 0 &&
    Array.isArray(row.images) &&
    row.images.every(
      (url) => typeof url === "string" && /^(https?:\/\/|\/(?!\/))/.test(url)
    )
  )
}

export const getProducts = cache(async (): Promise<Product[]> => {
  const url = process.env.PRODUCTS_API_URL || new URL("/api/products", process.env.BACKEND_URL || "http://127.0.0.1:8080")
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error("Ошибка загрузки каталога")
  const data: unknown = await res.json()
  if (
    !Array.isArray(data) ||
    !data.every(validProduct) ||
    new Set(data.map((p) => p.id)).size !== data.length
  )
    throw new Error("Некорректный формат каталога")
  return data
})
export const getProduct = async (id: string) =>
  (await getProducts()).find((product) => product.id === id)
