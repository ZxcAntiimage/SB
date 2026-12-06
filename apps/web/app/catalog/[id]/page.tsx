import { notFound } from "next/navigation"
import { Shop } from "@/components/Shop"
import { getProduct } from "@/entities/product/api/getProducts"
import { productPath } from "@/entities/product/model/types"
import { JsonLd, origin, seo } from "@/lib/seo"
import Detail from "./Detail"
type Props = { params: Promise<{ id: string }> }
export async function generateMetadata({ params }: Props) {
  const p = await getProduct((await params).id)
  if (!p) notFound()
  return seo(
    p.name + " · " + p.id,
    p.description,
    productPath(p.id),
    p.images[0]
  )
}
export default async function Page({ params }: Props) {
  const p = await getProduct((await params).id)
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
          image: p.images.map((url) => new URL(url, origin).href),
          material: p.metal,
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
