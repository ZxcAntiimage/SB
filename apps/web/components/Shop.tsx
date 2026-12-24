import Link from "next/link"
import { Header } from "@/widget/header"
import { Footer } from "@/widget/footer"
import { JsonLd, origin } from "@/lib/seo"
export function Shop({
  title,
  crumb,
  children,
}: {
  title: string
  crumb?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="shop">
      <Header />
      <div className="shop-shell">
        <nav className="trail" aria-label="Хлебные крошки">
          <Link href="/">Главная</Link> /{" "}
          {crumb && (
            <>
              <Link href="/catalog">Каталог</Link> /{" "}
            </>
          )}
          <span aria-current="page">{title}</span>
        </nav>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { name: "Главная", item: origin },
              ...(crumb
                ? [{ name: "Каталог", item: origin + "/catalog" }]
                : []),
              { name: title },
            ].map((p, i) => ({ ...p, "@type": "ListItem", position: i + 1 })),
          }}
        />
        <main>
          <h1>{title}</h1>
          {children}
        </main>
      </div>
      <Footer />
    </div>
  )
}
