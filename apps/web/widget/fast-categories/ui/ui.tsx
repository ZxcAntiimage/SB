import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

const collections = [
  { title: "Серьги", image: "/icons/itemsCategories2.jpeg", query: "?categories=earrings" },
  { title: "Кресты", image: "/icons/crosser.jpg", query: "?categories=crosses" },
  { title: "Браслеты", image: "/icons/itemsCategories7.jpeg", query: "?category=Браслеты" },
  { title: "Весь каталог", image: "/icons/itemsCategories8.jpeg", query: "" },
]

export default function FastCategories() {
  return (
    <section id="collections" className="boutique-home__section" aria-labelledby="fast-categories-heading">
      <div className="boutique-home__section-head">
        <div>
          <p className="boutique-home__eyebrow">Коллекции</p>
          <h2 id="fast-categories-heading">Найдите своё украшение</h2>
        </div>
        <Link href="/catalog" className="boutique-home__button">
          В каталог <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="boutique-home__tiles">
        {collections.map(({ title, image, query }) => (
          <Link key={title} className="boutique-home__tile" href={`/catalog${query}`}>
            <Image src={image} alt="" fill sizes="(max-width: 460px) 94vw, (max-width: 720px) 47vw, 60vw" />
            <span>{title}</span>
            <span className="boutique-home__tile-arrow" aria-hidden="true">
              <ArrowUpRight size={19} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
