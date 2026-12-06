import { ArrowUpRight, CreditCard, RotateCcw, ShieldCheck, Truck } from "lucide-react"

export default function Info() {
  return (
    <section
      id="shopping"
      className="boutique-home__section boutique-home__shopping"
      aria-labelledby="info-heading"
    >
      <div className="boutique-home__section-head">
        <div>
          <p className="boutique-home__eyebrow">Покупателям</p>
          <h2 id="info-heading">Как заказать</h2>
        </div>
      </div>
      <div className="boutique-home__order-grid">
        <article className="boutique-home__order-card">
          <div className="boutique-home__order-icon"><ShieldCheck aria-hidden="true" /></div>
          <div>
            <h3>Заказ на Ozon</h3>
            <p>Если на товаре есть лейбл Ozon, покупка оформляется на маркетплейсе.</p>
            <a className="glass-control" href="https://www.ozon.ru/seller/serebryanyy-butik/" target="_blank" rel="noopener noreferrer">Перейти на Ozon <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </article>
        <article className="boutique-home__order-card">
          <div className="boutique-home__order-icon"><CreditCard aria-hidden="true" /></div>
          <div>
            <h3>Оплата напрямую</h3>
            <p>Оплатите заказ по реквизитам ИП на расчётный счёт или по QR-коду.</p>
          </div>
        </article>
        <article className="boutique-home__order-card">
          <div className="boutique-home__order-icon"><Truck aria-hidden="true" /></div>
          <div>
            <h3>Доставка</h3>
            <dl className="boutique-home__delivery">
              <div><dt>Почта России или СДЭК</dt><dd>400 ₽</dd></div>
              <div><dt>При заказе в прямом эфире</dt><dd>Бесплатно</dd></div>
            </dl>
          </div>
        </article>
        <article className="boutique-home__order-card">
          <div className="boutique-home__order-icon"><RotateCcw aria-hidden="true" /></div>
          <div>
            <h3>Возврат</h3>
            <p>Условия возврата можно уточнить в сообществе бутика.</p>
            <a href="https://vk.ru/silver_boutique44" target="_blank" rel="noopener noreferrer">
              Написать ВКонтакте <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>
    </section>
  )
}
