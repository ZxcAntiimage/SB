"use client"

import React, { useEffect, useRef, useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

export interface TestimonialItem {
  quote: string
  highlightedText?: string
  name: string
  role: string
}

export interface TestimonialsHangingCardsProps {
  title?: string
  subtitle?: string
  highlightSubtitle?: string
  badgeSymbol?: string
  testimonials?: TestimonialItem[]
  speed?: number
  className?: string
}

const defaultTestimonials: TestimonialItem[] = [
  {
    quote:
      "Танюша, благодарю за красоту. Калачи очень-очень понравились, красивые, изящные, суперские. Благодарю. В посылочке ещё и",
    highlightedText:
      "салфетка для серебряных украшений с инструкцией, написанной с юмором и душой.",
    name: "Наталья Бахвалова",
    role: "26 ноя в 9:39 · Серьги «Калачи»",
  },
  {
    quote: "Благодарим Элис Васильева за прекрасный отзыв о",
    highlightedText: "серьгах-кокошниках ❤️",
    name: "Элис Васильева",
    role: "15 ноя в 14:44 · Серьги в русском стиле",
  },
  {
    quote:
      "Очень красивый браслет! В оригинальном исполнении 🧡 Приятно осознавать, что",
    highlightedText: "камень подобран под мой знак зодиака 😎",
    name: "Наталья Инжир",
    role: "5 ноя в 13:22 · Браслет с камнем",
  },
  {
    quote:
      "Наконец я вижу вживую, на себе. Давно про эти серьги мечтала. Мечты должны сбываться!!! Сегодня получила свою выигранную подвеску! Очень приятно! Никогда не выигрывала в лотереях таких). Благодарю!",
    highlightedText: "Обязательно буду покупать ещё товары из вашего магазина.",
    name: "Ольга Денисова",
    role: "Отзыв покупателя · Подвеска и серьги",
  },
  {
    quote: "Обожаю изделия этого магазина! Давно хотела лунницу. Просто супер.",
    highlightedText: "Всё хорошо упаковано. Советую!",
    name: "Ольга Денисова",
    role: "1 ноя в 9:48 · Подвеска «Лунница»",
  },
  {
    quote:
      "Спасибо за прекрасные серьги в русском стиле. Качество украшений отличное. Очень рада, что у вас есть",
    highlightedText: "целая линейка украшений в русском стиле.",
    name: "Надежда Нефедова",
    role: "9 мар в 1:17 · Линейка в русском стиле",
  },
  {
    quote: "Спасибо за качественную булавочку из серебра.",
    highlightedText: "Блестит и спасает меня от сглаза.",
    name: "Надежда Сердцу Дорого",
    role: "16 сен 2025 · Серебряная булавка",
  },
]

export default function TestimonialsHangingCards({
  title = "Отзывы покупателей",
  subtitle = "Настоящие впечатления клиентов о серебряных украшениях",
  highlightSubtitle = "Silver BOUTIQUE",
  badgeSymbol = "*",
  testimonials = defaultTestimonials,
  speed = 55,
  className,
}: TestimonialsHangingCardsProps) {
  const scrollX = useRef(0)
  const cardsRef = useRef<(HTMLDivElement | null)[]>([])
  const [dimensions, setDimensions] = useState({ w: 1440, cx: 720 })
  const [canAnimate, setCanAnimate] = useState(false)
  const railRef = useRef<HTMLDivElement>(null)

  const duplicatedTestimonials = React.useMemo(() => {
    return [...testimonials, ...testimonials, ...testimonials]
  }, [testimonials])

  useEffect(() => {
    const motion = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)")
    const handleResize = () => {
      const width = railRef.current?.clientWidth || document.documentElement.clientWidth
      setDimensions({
        w: width,
        cx: width / 2,
      })
      setCanAnimate(motion.matches)
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    motion.addEventListener("change", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
      motion.removeEventListener("change", handleResize)
    }
  }, [])

  useEffect(() => {
    if (!canAnimate || !duplicatedTestimonials.length) return

    let animationFrameId: number
    let lastTime = performance.now()
    const cardWidth = 420
    const totalWidth = cardWidth * duplicatedTestimonials.length

    const animate = (time: number) => {
      const delta = time - lastTime
      lastTime = time

      if (!railRef.current?.matches(":hover")) {
        scrollX.current -= (speed * Math.min(delta, 50)) / 1000
      }

      cardsRef.current.forEach((card, idx) => {
        if (!card) return

        let x = (idx * cardWidth + scrollX.current) % totalWidth
        if (x < -cardWidth) x += totalWidth

        const cardCenter = x + cardWidth / 2
        const dipDepth = 85
        const safeCx = Math.max(dimensions.cx, 1)
        const normalizedX = (cardCenter - safeCx) / safeCx
        const y = dipDepth * (1 - Math.pow(normalizedX, 2))

        const slope =
          ((-2 * dipDepth) / Math.pow(safeCx, 2)) * (cardCenter - safeCx)
        const physicsAngle = Math.atan(slope) * (180 / Math.PI)

        const organicRotations = [-1.5, 2, -1, 1.5]
        const finalAngle =
          physicsAngle + organicRotations[idx % organicRotations.length]!

        card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${finalAngle}deg)`
      })

      animationFrameId = requestAnimationFrame(animate)
    }

    animationFrameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrameId)
  }, [dimensions.cx, duplicatedTestimonials.length, canAnimate, speed])

  return (
    <section
      aria-labelledby="testimonials-heading"
      className={cn(
        "relative flex w-full flex-col items-center overflow-x-clip px-4 pt-16 pb-16 text-[#E1E5E4] sm:px-6 sm:pt-20",
        className
      )}
    >
      <div className="pointer-events-none absolute -top-12 -left-12 h-80 w-80 rounded-full bg-[#9BA8AB]/10 blur-[110px]" />
      <div className="pointer-events-none absolute -right-12 -bottom-12 h-80 w-80 rounded-full bg-[#9BA8AB]/10 blur-[110px]" />

      <div className="relative z-10 flex w-full flex-col">
        <div className="mb-8 text-center md:text-left">
          <div className="mb-3 flex items-center justify-center gap-3 md:justify-start">
            <span className="h-px w-8 bg-[#9BA8AB]/40" />
            <span className="text-[10px] font-medium tracking-[0.35em] text-[#849497] uppercase">
              Отзывы
            </span>
            <span className="h-px w-8 bg-[#9BA8AB]/40" />
          </div>

          <h2
            id="testimonials-heading"
            className="flex items-center justify-center gap-2 text-3xl font-light tracking-tight text-[#E1E5E4] uppercase sm:text-5xl md:justify-start"
          >
            {badgeSymbol && (
              <span className="font-normal text-[#9BA8AB]">{badgeSymbol}</span>
            )}
            {title}
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed font-light text-[#9BA8AB] sm:text-base">
            {subtitle}{" "}
            {highlightSubtitle && (
              <span className="font-medium tracking-wider text-[#E1E5E4] uppercase">
                {highlightSubtitle}
              </span>
            )}
          </p>
        </div>

        <div className={cn("boutique-home__review-list grid gap-4", canAnimate && "md:sr-only")}>
          {testimonials.map((testimonial, idx) => (
            <article
              key={`${testimonial.name}-${idx}`}
              className="boutique-home__review-card flex w-full flex-col justify-between rounded-2xl p-5"
            >
              <p className="text-sm leading-relaxed font-light text-[#D5DCDB]">
                &ldquo;{testimonial.quote}{" "}
                {testimonial.highlightedText && (
                  <span className="font-medium text-white">
                    {testimonial.highlightedText}
                  </span>
                )}
                &rdquo;
              </p>

              <div className="mt-4 border-t border-white/10 pt-3">
                <h3 className="text-sm font-medium text-[#E1E5E4]">
                  {testimonial.name}
                </h3>
                <p className="text-xs font-light text-[#849497]">
                  {testimonial.role}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div
          ref={railRef}
          aria-hidden="true"
          className={cn("boutique-home__review-rail relative left-1/2 h-130 -translate-x-1/2 overflow-hidden", canAnimate ? "hidden md:block" : "hidden")}
        >
          <svg
            className="pointer-events-none absolute top-0 left-0 z-10 h-65 w-full"
            preserveAspectRatio="none"
          >
            <path
              d={`M 0 8 Q ${dimensions.cx} 170 ${dimensions.w} 8`}
              fill="none"
              className="stroke-white/15"
              strokeWidth="2"
            />
          </svg>

          <div className="relative h-full w-full">
            {duplicatedTestimonials.map((testimonial, idx) => {
              const isAccent = idx % 2 === 1
              const cardSurface = isAccent
                ? "border-white/20 bg-[#181c24]/90 text-[#E1E5E4]"
                : "border-white/10 bg-[#12141a]/85 text-[#E1E5E4]"
              const clipColor = isAccent ? "bg-[#9BA8AB]" : "bg-[#525252]"

              return (
                <div
                  key={`${testimonial.name}-${idx}`}
                  ref={(el) => {
                    cardsRef.current[idx] = el
                  }}
                  className="pointer-events-auto absolute top-0 left-0 flex w-105 origin-[50%_12px] flex-col items-center will-change-transform"
                >
                  <div
                    className={cn(
                      "relative z-20 -mb-2.5 flex h-9 w-5 flex-col items-center rounded-md pt-1.5 shadow-md",
                      clipColor
                    )}
                  >
                    <div className="h-2 w-2 rounded-full bg-[#0d1013]" />
                  </div>

                  <div
                    className={cn(
                      "boutique-home__review-card relative z-10 flex min-h-72.5 w-92.5 flex-col justify-between rounded-3xl border p-6 shadow-xl backdrop-blur-md transition-colors duration-300 hover:border-white/25",
                      cardSurface
                    )}
                  >
                    <p className="text-sm leading-relaxed font-light text-[#D5DCDB] sm:text-base">
                      &ldquo;{testimonial.quote}{" "}
                      {testimonial.highlightedText && (
                        <span className="font-medium text-white underline decoration-white/25 underline-offset-4">
                          {testimonial.highlightedText}
                        </span>
                      )}
                      &rdquo;
                    </p>

                    <div className="mt-5 border-t border-white/10 pt-4">
                      <h3 className="text-sm font-medium tracking-wide text-[#E1E5E4] uppercase">
                        {testimonial.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-light text-[#849497]">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
