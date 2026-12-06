import Link from "next/link"
import { Shop } from "@/components/Shop"
import { Photo } from "@/components/Photo"
import { seo } from "@/lib/seo"
import { getProducts } from "@/entities/product/api/getProducts"
import { money, productPath } from "@/entities/product/model/types"
import { Filters } from "./CatalogFilters"
import {
  catalogUrl,
  readFilters,
  matches,
  toggle,
  facets,
  type Query,
} from "./filters"
import { ArrowUpRight, X } from "lucide-react"
import "./catalog.css"
type Props = { searchParams: Promise<Query> }
const PAGE_SIZE = 12
export async function generateMetadata({ searchParams }: Props) {
  const q = await searchParams
  const n = Number(q.page)
  const path = Number.isInteger(n) && n > 1 ? "/catalog?page=" + n : "/catalog"
  return {
    ...seo(
      "Каталог украшений" + (n > 1 ? " · страница " + n : ""),
      "Коллекция серебряных колец, подвесок, серёг и браслетов. Выбор по металлу, вставке и цене.",
      path
    ),
    robots: {
      index: !Object.keys(q).some((key) => key !== "page"),
      follow: true,
    },
  }
}
export default async function Page({ searchParams }: Props) {
  const [items, q] = await Promise.all([getProducts(), searchParams])
  const filters = readFilters(q)
  const filtered = items.filter((row) => matches(row, filters))
  const rows = items.map(({ category, metal, stone, price }) => ({
    category,
    metal,
    stone,
    price,
  }))
  const chips = facets.flatMap((key) =>
    filters[key].map((value) => ({
      label: value,
      url: catalogUrl(toggle(filters, key, value)),
    }))
  )
  if (filters.min)
    chips.push({
      label: "От " + money(Number(filters.min)),
      url: catalogUrl({ ...filters, min: "" }),
    })
  if (filters.max)
    chips.push({
      label: "До " + money(Number(filters.max)),
      url: catalogUrl({ ...filters, max: "" }),
    })
  const pages = Math.ceil(filtered.length / PAGE_SIZE)
  const page = Math.max(1, Math.min(Math.trunc(Number(q.page)) || 1, pages))
  const href = (page: number) => catalogUrl(filters, page)
  return (
    <Shop title="Каталог украшений" catalog>
      <div className="catalog-layout atelier">
        <Filters key={href(page)} rows={rows} initial={filters} />
        <section aria-label="Результаты подбора">
          <div className="result-line">
            <h2>Украшения</h2>
            <span className="inventory">
              {filtered.length} из {items.length}
            </span>
          </div>
          {chips.length > 0 && (
            <nav className="applied" aria-label="Выбранные фильтры">
              {chips.map((chip) => (
                <Link
                  scroll={false}
                  key={chip.url}
                  href={chip.url}
                  aria-label={"Убрать фильтр " + chip.label}
                >
                  {chip.label}
                  <X size={12} />
                </Link>
              ))}
            </nav>
          )}
          <div className="product-grid">
            {filtered
              .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
              .map((p) => (
                <Link
                  className="product-card"
                  href={productPath(p.id)}
                  key={p.id}
                >
                  <div className="catalog-image">
                    <Photo name={p.name} src={p.images[0]} />
                    <span className="sku">{p.id}</span>
                    <span className="card-arrow">
                      <ArrowUpRight size={17} />
                    </span>
                  </div>
                  <small>{p.metal}</small>
                  <h2>{p.name}</h2>
                  <p>{money(p.price)}</p>
                </Link>
              ))}
          </div>
          {!filtered.length && (
            <div className="no-results">
              <p>Изделий с такими параметрами пока нет.</p>
              <Link href="/catalog">Сбросить фильтры →</Link>
            </div>
          )}
          {pages > 1 && (
            <nav className="pages" aria-label="Страницы каталога">
              {Array.from({ length: pages }, (_, i) => i + 1)
                .filter(
                  (n) => n === 1 || n === pages || Math.abs(n - page) <= 2
                )
                .map((n, i, arr) => (
                  <span key={n}>
                    {i > 0 && arr[i - 1]! < n - 1 && " … "}
                    <Link
                      aria-label={"Страница " + n}
                      aria-current={n === page ? "page" : undefined}
                      href={href(n)}
                    >
                      {n}
                    </Link>
                  </span>
                ))}
            </nav>
          )}
        </section>
      </div>
    </Shop>
  )
}
