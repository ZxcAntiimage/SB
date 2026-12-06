import type { Product } from "./types"

const types = [
  ["Кольца", "Кольцо"],
  ["Серьги", "Серьги"],
  ["Подвески", "Подвеска"],
  ["Браслеты", "Браслет"],
  ["Кресты", "Крест"],
  ["Цепочки", "Цепочка"],
] as const
const collections = [
  "Лунный свет",
  "Роса",
  "Орбита",
  "Тихая вода",
  "Север",
  "Линия",
  "Вечер",
  "Созвездие",
]
const metals = ["Серебро 925", "Серебро с позолотой", "Родированное серебро"]
const stones = ["Без вставок", "Фианит", "Жемчуг", "Аметист", "Топаз"]
export const samples: Product[] = Array.from({ length: 200 }, (_, i) => {
  const [category, type] = types[i % types.length]!
  const collection =
    collections[Math.floor(i / types.length) % collections.length]
  const metal = metals[(Math.floor(i / 6) + i) % metals.length]!
  const stone = stones[(Math.floor(i / 5) + i) % stones.length]!
  const id = "SB-" + String(i + 1).padStart(4, "0")
  return {
    id,
    name: type + " «" + collection + "»",
    category,
    metal,
    stone,
    price: 1900 + ((i * 379) % 17500),
    images: [],
    description:
      type +
      " из коллекции «" +
      collection +
      "». Мягкие линии и лаконичная форма позволяют носить украшение отдельно или сочетать с другими изделиями коллекции. Исполнение — " +
      metal.toLowerCase() +
      ".",
  }
})
