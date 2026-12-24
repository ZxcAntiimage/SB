import { marketplaces } from "@/lib/marketplaces"
import { ArrowUpRight } from "lucide-react"
import { Shop } from "@/components/Shop"
import { seo, JsonLd, origin } from "@/lib/seo"
import Image from "next/image"
import { Seller } from "@/components/Seller"
export const metadata = seo(
  "Контакты бутика",
  "Как связаться с Серебряным Бутиком по телефону, электронной почте или в социальных сетях для подбора украшений.",
  "/contacts"
)
export default function Contacts() {
  return (
    <Shop title="Контакты">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: origin + "/contacts",
          name: "Контакты Серебряного Бутика",
        }}
      />
      <div className="split">
        <section className="fields">
          <h2>Поможем выбрать украшение</h2>
          <p>
            Чтобы узнать размер или наличие, укажите в сообщении артикул
            изделия.
          </p>
          <a className="contact-link" href="tel:+79536525050">
            +7 (953) 652-50-50 ↗
          </a>
          <a className="contact-link" href="mailto:silverboutique44@gmail.com">
            silverboutique44@gmail.com ↗
          </a>
          <div className="tools">
            <a className="glass-control" href="https://vk.ru/silver_boutique44">
              ВКонтакте ↗
            </a>
            <a
              className="glass-control"
              href="https://max.ru/channel_SilverBoutique"
            >
              Канал в MAX ↗
            </a>
          </div>
          <section className="market-links">
            <h2>Мы на маркетплейсах</h2>
            <div>
              {marketplaces.map(({ name, href }) => (
                <a
                  key={name}
                  className="glass-control"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {name}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
          <Seller />
        </section>
        <div className="jewel">
          <Image
            fill
            sizes="(max-width:700px) 94vw, 46vw"
            src="/icons/itemsCategories8.jpeg"
            alt="Украшения из коллекции бутика"
          />
        </div>
      </div>
    </Shop>
  )
}
