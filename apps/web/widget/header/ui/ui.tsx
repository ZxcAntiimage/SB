import Link from "next/link"
import StaggeredMenu from "@workspace/ui/components/StaggeredMenu"

const items = [
  {label: "Главная", link: "/"},
  {label: "Каталог", link: "/catalog"},
  {label: "Коллекции", link: "/#collections"},
  {label: "О бутике", link: "/#about"},
  {label: "Как заказать", link: "/#shopping"},
  {label: "Корзина", link: "/basket"},
  {label: "Контакты", link: "/contacts"},
]
const socialItems = [
  {label: "Ozon", link: "https://www.ozon.ru/seller/serebryanyy-butik/"},
  {label: "Wildberries", link: "https://www.wildberries.ru/seller/250009271"},
  {label: "ВКонтакте", link: "https://vk.ru/silver_boutique44"},
  {label: "Max", link: "https://max.ru/channel_SilverBoutique"},
]
export default function Header() {
  return <header className="shop-header">
    <Link href="/" className="shop-header__brand"><span aria-hidden="true">✦</span><span>Серебряный Бутик</span></Link>
    <nav className="shop-header__nav" aria-label="Основная навигация">
      <a className="glass-control" href={socialItems[0]!.link} target="_blank" rel="noopener noreferrer">Ozon ↗</a>
      <StaggeredMenu items={items} socialItems={socialItems} />
    </nav>
  </header>
}
