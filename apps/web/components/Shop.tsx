import Link from "next/link"
import { Footer } from "@/widget/footer"
import { Header } from "@/widget/header"

export function Shop({
  title,
  children,
  crumb,
  catalog,
}: {
  title: string
  children: React.ReactNode
  catalog?: boolean
  crumb?: boolean
}) {
  return (
    <div className={catalog ? "shop catalogue" : "shop"}>
      <Header />
      <div className="shop-shell">
        <nav className="trail" aria-label="Хлебные крошки">
          <Link href="/">Главная</Link>
          <span aria-hidden="true">/</span>
          {crumb && (
            <>
              <Link href="/catalog">Каталог</Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span aria-current="page">{title}</span>
        </nav>
        <main>
          {catalog ? (
            <header className="collection-cover">
              <h1>
                Каталог
                <br />
                <em>украшений</em>
              </h1>
              <img src="/icons/earring_bg2.png" alt="" />
            </header>
          ) : (
            <h1>{title}</h1>
          )}
          {children}
        </main>
      </div>
      <Footer />
    </div>
  )
}
