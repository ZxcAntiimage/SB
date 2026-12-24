import { connection } from "next/server"
import { CatalogPage } from "@/views/catalog"
import { Shop } from "@/components/Shop"
import { seo } from "@/lib/seo"

export const metadata = seo(
  "Каталог серебряных украшений",
  "Серебряные серьги и подвески с родиевым покрытием. Выберите украшение по цене и весу, посмотрите фотографии и размеры.",
  "/catalog"
)

export default async function Page() {
  await connection()
  return (
    <Shop title="Каталог">
      <CatalogPage />
    </Shop>
  )
}
