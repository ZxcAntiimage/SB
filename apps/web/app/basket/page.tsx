import { seo } from "@/lib/seo"
import Basket from "@/views/basket/ui/ui"
export const metadata = {
  ...seo(
    "Корзина",
    "Состав заказа и контактные данные для оформления.",
    "/basket"
  ),
  robots: { index: false, follow: true },
}
export default function Page() {
  return (
      <Basket />
  )
}
