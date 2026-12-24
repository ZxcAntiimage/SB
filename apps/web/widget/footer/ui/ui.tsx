"use client"

import Link from "next/link"
import { Mail, MessageCircle, Phone, ShoppingBag, Sparkles } from "lucide-react"

export default function Footer() {
  return (
    <footer className="relative z-10 mt-auto flex min-h-72 w-full flex-col justify-between overflow-hidden border-t border-white/10 bg-[#0d1013]/90 pt-14 pb-32 text-[#E1E5E4] backdrop-blur-md">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-linear-to-b from-[#9BA8AB]/6 to-transparent" />

      <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-10 px-4 sm:px-6 md:flex-row md:items-start lg:px-8">
        <div className="flex max-w-md flex-col items-center text-center md:items-start md:text-left">
          <Link href="/" className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#E1E5E4]">
              <Sparkles className="h-5 w-5 text-[#9BA8AB]" />
            </span>
            <div className="flex flex-col">
              <span className="text-lg font-medium tracking-[0.08em] text-[#E1E5E4]">
                SILVER BOUTIQUE
              </span>
              <span className="text-[11px] tracking-[0.22em] text-[#849497] uppercase">
                Серебряный Бутик
              </span>
            </div>
          </Link>

          <p className="text-sm leading-relaxed font-light text-[#9BA8AB]">
            Бренд авторских серебряных украшений со смыслом. Аксессуары для
            повседневного образа и особых случаев, которые помогают подчеркнуть
            ваш стиль и характер.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href="https://vk.ru/silver_boutique44"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-3.5 py-2 text-xs font-medium text-[#D5DCDB] transition-colors hover:border-white/25 hover:bg-white/8 hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-[#9BA8AB]" />
              ВКонтакте (@silver_boutique44)
            </a>

            <a
              href="https://max.ru/channel_SilverBoutique"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-3.5 py-2 text-xs font-medium text-[#D5DCDB] transition-colors hover:border-white/25 hover:bg-white/8 hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-[#9BA8AB]" />
              Канал в Max
            </a>

            <a
              className="glass-control"
              href="https://www.ozon.ru/seller/serebryanyy-butik/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ShoppingBag className="h-4 w-4" /> Ozon
            </a>
            <a
              href="https://www.wildberries.ru/seller/250009271"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-3.5 py-2 text-xs font-medium text-[#D5DCDB] transition-colors hover:border-white/25 hover:bg-white/8 hover:text-white"
            >
              <ShoppingBag className="h-4 w-4 text-[#9BA8AB]" />
              Wildberries
            </a>
          </div>
        </div>

        <nav
          aria-label="Навигация по сайту"
          className="grid w-full grid-cols-1 gap-8 text-center sm:grid-cols-2 md:w-auto md:grid-cols-2 md:gap-14 md:text-left"
        >
          <div>
            <div className="mb-3.5 text-xs font-medium tracking-[0.25em] text-[#849497] uppercase">
              Магазин
            </div>
            <ul className="space-y-2.5 text-sm font-light text-[#9BA8AB]">
              <li>
                <Link
                  href="/catalog"
                  className="transition-colors hover:text-white"
                >
                  Каталог
                </Link>
              </li>
              <li>
                <Link
                  href="/basket"
                  className="transition-colors hover:text-white"
                >
                  Корзина
                </Link>
              </li>
              <li>
                <a
                  href="https://www.ozon.ru/seller/serebryanyy-butik/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Витрина на Ozon
                </a>
              </li>
              <li>
                <a
                  href="https://www.wildberries.ru/seller/250009271"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Витрина на Wildberries
                </a>
              </li>
              <li>
                <a
                  href="https://max.ru/channel_SilverBoutique"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Канал в Max
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="mb-3.5 text-xs font-medium tracking-[0.25em] text-[#849497] uppercase">
              <Link href="/contacts">Контакты</Link>
            </div>
            <ul className="space-y-2.5 text-sm font-light text-[#9BA8AB]">
              <li className="text-[#D5DCDB]">Алевтина Баженова</li>
              <li>
                <a
                  href="tel:+79536525050"
                  className="inline-flex items-center justify-center gap-2 transition-colors hover:text-white md:justify-start"
                >
                  <Phone className="h-3.5 w-3.5 text-[#849497]" />
                  +7 (953) 652-50-50
                </a>
              </li>
              <li>
                <a
                  href="mailto:silverboutique44@gmail.com"
                  className="inline-flex items-center justify-center gap-2 transition-colors hover:text-white md:justify-start"
                >
                  <Mail className="h-3.5 w-3.5 text-[#849497]" />
                  silverboutique44@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://vk.ru/silver_boutique44"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Сообщество ВКонтакте
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="mx-auto mt-12 flex w-full max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/10 px-4 pt-6 text-center text-xs text-[#849497] sm:flex-row sm:px-6 lg:px-8">
        <span>
          © {new Date().getFullYear()} Silver BOUTIQUE. Все права защищены.
        </span>
        <Link href="/terms">Доставка и возврат</Link>
        <Link href="/privacy">Политика конфиденциальности</Link>
        <Link href="/consent">Согласие на обработку данных</Link>
      </div>
    </footer>
  )
}
