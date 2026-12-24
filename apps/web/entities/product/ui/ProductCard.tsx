import Image from "next/image"
import Link from "next/link"
import { type Product, productPath } from "../model/types"
import { rub } from "../api/getProducts"
import { ArrowUpRight } from "lucide-react"
export default function ProductCard({ product: p }: { product: Product }) {
  return (
    <Link href={productPath(p.id)} className="product-card">
      <div className="jewel">
        <Image
          fill
          sizes="(max-width:950px) 46vw, 31vw"
          src={p.image}
          alt={p.name}
        />
        <span className="glass-control">
          <ArrowUpRight />
        </span>
      </div>
      <small>
        {p.id} · {p.weight} г
      </small>
      <h2>{p.name}</h2>
      <p>{rub(p.price)}</p>
    </Link>
  )
}
