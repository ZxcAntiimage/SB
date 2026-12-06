import type { Metadata } from "next"

export const origin = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).origin
export const brand = "Silver Boutique"
export function seo(
  title: string,
  description: string,
  path: string,
  image = "/icons/HeroIcon.png"
): Metadata {
  const url = new URL(path, origin).href
  const images = [new URL(image, origin).href]
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: brand,
      type: "website",
      locale: "ru_RU",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}
