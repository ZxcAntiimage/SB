import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import earrings from "@/public/icons/earring_bg2.png"

export default function Hero() {
  return (
    <section className="boutique-home__hero" aria-labelledby="home-title">
      <div className="boutique-home__hero-copy">
        <p className="boutique-home__eyebrow">Серебряный Бутик</p>
        <h1 id="home-title">
          Авторские <span>серебряные</span> украшения
        </h1>
        <p className="boutique-home__intro">
          Украшения со смыслом и характером для повседневных образов и особых случаев.
        </p>
        <div className="boutique-home__actions">
          <Link href="/catalog" className="boutique-home__button boutique-home__button--primary">
            Смотреть каталог <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <a href="#collections" className="boutique-home__button">
            Коллекции <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="boutique-home__hero-art">
        <span className="boutique-home__sparkle boutique-home__sparkle--top" aria-hidden="true">✧</span>
        <Image
          src={earrings}
          alt="Серебряные серьги с ажурным орнаментом и подвесками"
          priority
          sizes="(max-width: 720px) 90vw, (max-width: 1700px) 49vw, 870px"
        />
        <span className="boutique-home__sparkle boutique-home__sparkle--bottom" aria-hidden="true">✦</span>
      </div>
    </section>
  )
}
