export type Product = {
  id: string
  name: string
  type: string
  price: number
  weight: number
  coating: string
  gallery: string[]
  image: string
  description: string
}
export const productPath = (id: string) => "/catalog/" + encodeURIComponent(id)
