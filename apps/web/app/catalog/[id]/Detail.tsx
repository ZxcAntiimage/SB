"use client"
import { useState, useRef } from "react"
import { Expand, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useDispatch, useSelector } from "react-redux"
import { change } from "@/features/basket/model/basketSlice"
import type { RootState } from "@/shared/lib/store"
import type { Product } from "@/entities/product"
import { rub } from "@/entities/product/api/getProducts"
export default function Detail({ product: p }: { product: Product }) {
  const images = [p.image, ...p.gallery]
  const [photo, select] = useState(0)
  const viewer = useRef<HTMLDialogElement>(null)
  const dispatch = useDispatch()
  const count = useSelector((s: RootState) => s.basket[p.id] || 0)
  return (
    <div className="split">
      <div>
        <button
          type="button"
          className="jewel showcase"
          onClick={() => viewer.current?.showModal()}
          aria-label="Увеличить фотографию"
        >
          <Image
            fill
            priority
            sizes="(max-width:700px) 94vw, 48vw"
            src={images[photo]}
            alt={p.name}
          />
          <span className="glass-control">
            <Expand size={18} />
          </span>
        </button>
        <div className="thumbs">
          {images.map((src, i) => (
            <button
              type="button"
              key={src}
              aria-label={"Фото " + (i + 1)}
              aria-pressed={i === photo}
              onClick={() => select(i)}
            >
              <Image
                width={70}
                height={70}
                src={src}
                className="photo"
                alt=""
              />
            </button>
          ))}
        </div>
        <dialog ref={viewer} className="viewer" aria-label={p.name}>
          <div className="tools">
            <button
              onClick={() => viewer.current?.close()}
              aria-label="Закрыть фото"
            >
              <X size={20} />
            </button>
          </div>
          <div className="full-product">
            <Image
              fill
              sizes="(max-width:780px) 94vw, 780px"
              src={images[photo]}
              alt={p.name}
            />
          </div>
        </dialog>
      </div>
      <section className="panel fields">
        <small>
          {p.type} · {p.id}
        </small>
        <h2>{rub(p.price)}</h2>
        <p>{p.description}</p>
        <dl>
          <div>
            <dt>Вес</dt>
            <dd>{p.weight} г</dd>
          </div>
          <div>
            <dt>Покрытие</dt>
            <dd>{p.coating}</dd>
          </div>
          <div>
            <dt>Металл</dt>
            <dd>Серебро</dd>
          </div>
          <div>
            <dt>Наличие</dt>
            <dd>По запросу</dd>
          </div>
        </dl>
        {count ? (
          <Link className="primary" href="/basket">
            Перейти в корзину · {count} шт.
          </Link>
        ) : (
          <button
            className="primary"
            onClick={() => dispatch(change({ id: p.id, n: 1 }))}
          >
            Добавить в корзину
          </button>
        )}
        <Link href="/terms">Доставка и возврат ↗</Link>
      </section>
    </div>
  )
}
