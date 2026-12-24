import catalog from "@/lib/catalog.json"
export function getProducts() {
  return catalog
}
export function getProduct(id: string) {
  return catalog.find((p) => p.id === id)
}
export function rub(value: number) {
  return value.toLocaleString("ru-RU") + " ₽"
}
