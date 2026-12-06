"use client"
import { useRef, useEffect, useState } from 'react'

type Item = { label: string; link: string; ariaLabel?: string }
export default function StaggeredMenu({items, socialItems = []}: {items: Item[]; socialItems?: Item[]}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])
  return <>
    <button ref={trigger} type="button" className="glass-control staggered-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={() => {dialog.current?.showModal(); setOpen(true)}}>Меню <span aria-hidden="true">☰</span></button>
    <dialog ref={dialog} className="staggered-menu" aria-label="Навигация по магазину" onClose={() => {setOpen(false); trigger.current?.focus()}} onClick={e => {if(e.target === e.currentTarget) dialog.current?.close()}}>
      <div className="staggered-menu__panel">
        <div className="staggered-menu__top"><span>Серебряный Бутик</span><button type="button" className="glass-control" onClick={() => dialog.current?.close()} aria-label="Закрыть меню">Закрыть ×</button></div>
        <nav aria-label="Разделы магазина" className="staggered-menu__links">{items.map((item, i) => <a key={item.link} style={{animationDelay: `${80 + i * 65}ms`}} href={item.link} aria-label={item.ariaLabel || item.label} onClick={() => dialog.current?.close()}><small>{String(i + 1).padStart(2, '0')}</small>{item.label}<span aria-hidden="true">↗</span></a>)}</nav>
        <div className="staggered-menu__socials">{socialItems.map(item => <a className="glass-control" key={item.link} href={item.link} target="_blank" rel="noopener noreferrer">{item.label} ↗</a>)}</div>
      </div>
    </dialog>
  </>
}
