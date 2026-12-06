export type Product = {
  id: string
  name: string
  category: string
  metal: string
  stone: string
  price: number
  description: string
  images: string[]
}

export const money = (value: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
  }).format(value)
export const productPath = (id: string) => "/catalog/" + encodeURIComponent(id)
