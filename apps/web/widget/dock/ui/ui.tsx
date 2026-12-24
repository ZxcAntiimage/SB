"use client"
import type { RootState } from "@/shared/lib/store"
import Dock from "@workspace/ui/components/Dock"
import { House, LayoutGrid, ShoppingCart, MapPin } from "lucide-react"
import { useSelector } from "react-redux"

import { usePathname, useRouter } from "next/navigation"

export default function DockNav() {
  const router = useRouter()
  const pathname = usePathname()

  const count = useSelector((s: RootState) =>
    Object.values(s.basket).reduce((a, b) => a + b, 0)
  )
  const items = [
    {
      icon: <House />,
      active: pathname === "/",
      label: "Главная",
      onClick: () => router.push("/"),
    },
    {
      icon: <LayoutGrid />,
      active: pathname.startsWith("/catalog"),
      label: "Каталог",
      onClick: () => router.push("/catalog"),
    },
    {
      icon: <ShoppingCart />,
      badge: count || undefined,
      active: pathname === "/basket",
      label: "Корзина",
      onClick: () => router.push("/basket"),
    },
    {
      icon: <MapPin />,
      label: "Контакты",
      active: pathname === "/contacts",
      onClick: () => router.push("/contacts"),
    },
  ]

  return (
    <Dock
      items={items}
      baseItemSize={44}
      magnification={70}
      panelHeight={68}
      accentColor="#0a84ff"
      badgeColor="#ff453a"
      position="bottom"
      distance={200}
      gap={10}
      roundness={0.5}
      bounce
      autoHide={false}
      tiles
      showLabels
      showIndicators
      showBadges
    />
  )
}
