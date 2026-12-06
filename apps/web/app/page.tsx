import HomePage from "@/views/home"
import { seo, JsonLd, origin, brand } from "@/lib/seo"
export const metadata = seo(
  "Авторские серебряные украшения",
  "Серебряный Бутик — каталог авторских украшений, коллекции и контакты магазина.",
  "/"
)
export default function Page() {
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "OnlineStore",
          name: brand,
          url: origin,
          telephone: "+79536525050",
          email: "silverboutique44@gmail.com",
          sameAs: [
            "https://vk.ru/silver_boutique44",
            "https://max.ru/channel_SilverBoutique",
            "https://www.wildberries.ru/seller/250009271",
          ],
        }}
      />
      <HomePage />
    </main>
  )
}
