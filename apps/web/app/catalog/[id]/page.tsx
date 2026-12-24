import { notFound } from "next/navigation"
import { Shop } from "@/components/Shop"
import { getProduct } from "@/entities/product/api/getProducts"
import { productPath } from "@/entities/product/model/types"
import { JsonLd, origin, seo } from "@/lib/seo"
import Detail from "./Detail"
type Props = { params: Promise<{ id: string }> }
function productFromPath(id: string) {
  try {
    return getProduct(decodeURIComponent(id))
  } catch {
    return undefined
  }
}
export async function generateMetadata({ params }: Props) {
  const p = productFromPath((await params).id)
  if (!p) notFound()
  return seo(p.name + " · " + p.id, p.description, productPath(p.id), p.image)
}
export default async function Page({ params }: Props) {
  const p = productFromPath((await params).id)
  if (!p) notFound()
  return (
    <Shop title={p.name} crumb>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          sku: p.id,
          description: p.description,
          image: [p.image, ...p.gallery].map(
            (src) => new URL(src, origin).href
          ),
          material: "Серебро",
          weight: {
            "@type": "QuantitativeValue",
            value: p.weight,
            unitCode: "GRM",
          },
          additionalProperty: {
            "@type": "PropertyValue",
            name: "Покрытие",
            value: p.coating,
          },
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "RUB",
            url: origin + productPath(p.id),
          },
        }}
      />
      <Detail product={p} />
    </Shop>
  )
}
