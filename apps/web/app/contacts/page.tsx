import { Shop } from "@/components/Shop"
import { seo } from "@/lib/seo"
export const metadata = seo(
  "Контакты",
  "Телефон и почта Серебряного Бутика, сообщество ВКонтакте, канал Max и витрины Ozon и Wildberries.",
  "/contacts"
)
const links = [
  ["Ozon", "Витрина магазина", "https://www.ozon.ru/seller/serebryanyy-butik/"],
  ["Телефон", "+7 (953) 652-50-50", "tel:+79536525050"],
  [
    "Электронная почта",
    "silverboutique44@gmail.com",
    "mailto:silverboutique44@gmail.com",
  ],
  ["ВКонтакте", "@silver_boutique44", "https://vk.ru/silver_boutique44"],
  ["Max", "Канал Silver Boutique", "https://max.ru/channel_SilverBoutique"],
  [
    "Wildberries",
    "Витрина магазина",
    "https://www.wildberries.ru/seller/250009271",
  ],
]
export default function Contacts() {
  const address = process.env.SHOP_ADDRESS
  const query = address
    ? "text=" + encodeURIComponent(address)
    : "ll=40.9269%2C57.7679&z=12"
  return (
    <Shop title="Контакты">
      <div className="split">
        <section className="panel">
          <small>Связь с магазином</small>
          <h2>Алевтина Баженова</h2>
          <dl>
            {links.map(([label, text, href]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <a href={href}>{text}</a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel">
          <h2>Яндекс Карты</h2>
          <p>{address || "г. Кострома"}</p>
          <iframe
            className="map"
            title="Яндекс Карты"
            loading="lazy"
            src={
              process.env.YANDEX_MAP_EMBED_URL ||
              "https://yandex.ru/map-widget/v1/?" + query
            }
          />
          <a
            href={
              process.env.YANDEX_MAP_URL || "https://yandex.ru/maps/?" + query
            }
            target="_blank"
            rel="noreferrer"
          >
            Открыть в Яндекс Картах ↗
          </a>
        </section>
      </div>
    </Shop>
  )
}
