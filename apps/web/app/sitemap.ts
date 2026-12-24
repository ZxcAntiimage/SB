import type { MetadataRoute } from "next"
import { origin } from "@/lib/seo"
import { getProducts } from "@/entities/product/api/getProducts"
import { productPath } from "@/entities/product/model/types"
export const dynamic = "force-dynamic"
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await getProducts()
  return [
    "/",
    "/catalog",
    "/contacts",
    "/privacy",
    "/terms",
    "/consent",
    ...items.map((p) => productPath(p.id)),
  ].map((path) => ({ url: origin + path }))
}
