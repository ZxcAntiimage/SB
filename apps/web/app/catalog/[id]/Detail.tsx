"use client"
import { useContext, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import Link from "next/link"
import { ZoomIn, Minus, Plus, X } from "lucide-react"
import { Photo } from "@/components/Photo"
import { Button } from "@workspace/ui/components/button"
import { add } from "@/features/basket/model/basketSlice"
import { BasketReady } from "@/app/providers/StoreProvider"
import { money, type Product } from "@/entities/product/model/types"

export default function Detail({ product: p }: { product: Product }) {
  const dispatch = useDispatch(),
    ready = useContext(BasketReady)
  const [view, setView] = useState(0),
    [zoom, setZoom] = useState(1),
    [added, setAdded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const images = p.images.length ? p.images : [undefined, undefined]
  const photo = <Photo name={p.name} src={images[view]} view={view} />
  return (
    <div className="split">
      <section>
        <button
          aria-label="Увеличить изображение"
          className="gallery"
          onClick={() => {
            setZoom(1)
            dialog.current?.showModal()
          }}
        >
          {photo}
          <ZoomIn />
        </button>
        <div className="thumbs">
          {images.map((src, i) => (
            <button
              aria-label={"Показать вид " + (i + 1)}
              aria-pressed={view === i}
              key={i}
              onClick={() => setView(i)}
            >
              <Photo name={p.name} src={src} view={i} />
            </button>
          ))}
        </div>
        <dialog
          ref={dialog}
          className="viewer"
          aria-label="Просмотр фотографии"
        >
          <div className="tools">
            <button
              aria-label="Уменьшить"
              disabled={zoom <= 1}
              onClick={() => setZoom(zoom - 0.5)}
            >
              <Minus />
            </button>
            <span>{zoom * 100}%</span>
            <button
              disabled={zoom >= 3}
              aria-label="Увеличить"
              onClick={() => setZoom(zoom + 0.5)}
            >
              <Plus />
            </button>
            <button
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="zoom-window">
            <div style={{ width: zoom * 100 + "%" }}>{photo}</div>
          </div>
        </dialog>
      </section>
      <section className="panel detail">
        <small>Артикул · {p.id}</small>
        <h2>{money(p.price)}</h2>
        <p>{p.description}</p>
        <dl>
          {[
            ["Категория", p.category],
            ["Металл", p.metal],
            ["Вставка", p.stone],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <Button
          className="primary"
          disabled={!ready}
          onClick={() => {
            dispatch(add(p))
            setAdded(true)
          }}
        >
          Добавить в корзину
        </Button>
        {added && (
          <p role="status">
            Добавлено. <Link href="/basket">Перейти в корзину →</Link>
          </p>
        )}
      </section>
    </div>
  )
}
