import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

const collections = [
  {
    title: "Серьги",
    image: "/icons/itemsCategories2.jpeg",
    query: "?category=Серьги",
  },
  {
    title: "Подвески",
    image: "/products/bp006-6.webp",
    query: "?category=Подвески",
  },
  {
    title: "Подвески на серьги",
    image: "/products/bp009-3.webp",
    query: "?category=Подвески+на+серьги",
  },
  { title: "Весь каталог", image: "/icons/itemsCategories8.jpeg", query: "" },
]

export default function FastCategories() {
  return (
    <section
      id="collections"
      className="boutique-home__section"
      aria-labelledby="fast-categories-heading"
    >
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
          <Link
            key={title}
            className="boutique-home__tile"
            href={`/catalog${query}`}
          >
            <Image
              src={image}
              alt=""
              fill
              sizes="(max-width: 460px) 94vw, (max-width: 720px) 47vw, 60vw"
            />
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
