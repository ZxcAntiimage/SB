import "./catalog.css"
import { Shop } from "@/components/Shop"
export default function Loading() {
  return (
    <Shop title="Каталог украшений" catalog>
      <div
        role="status"
        aria-label="Загрузка изделий"
        className="catalog-layout atelier"
      >
        <div className="panel skeleton" />
        <div className="product-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <div className="photo skeleton" key={i} />
          ))}
        </div>
      </div>
    </Shop>
  )
}
