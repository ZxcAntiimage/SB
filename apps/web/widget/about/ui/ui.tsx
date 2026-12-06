import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import jewelry from "@/public/icons/itemsCategories3.jpeg"

export default function About() {
  return (
    <section id="about" className="boutique-home__section boutique-home__about" aria-labelledby="about-heading">
      <div className="boutique-home__about-copy">
        <p className="boutique-home__eyebrow">О бутике</p>
        <h2 id="about-heading">Больше, чем украшения</h2>
        <p className="boutique-home__intro">
          Мы верим, что украшения способны хранить воспоминания, передавать
          эмоции и подчёркивать индивидуальность.
        </p>
        <a href="https://vk.ru/silver_boutique44" className="boutique-home__button" target="_blank" rel="noopener noreferrer">
          Бутик ВКонтакте <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="boutique-home__portrait">
        <Image src={jewelry} alt="Ажурные серьги с подвесками на ткани" fill sizes="(max-width: 720px) 94vw, 48vw" />
      </div>
    </section>
  )
}
