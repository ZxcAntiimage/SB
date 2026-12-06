"use client"
import Dock from "@workspace/ui/components/Dock"
import { House, LayoutGrid, ShoppingCart, MapPin } from "lucide-react"
import { useSelector } from "react-redux"
import type { RootState } from "@/shared/lib/redux/store"
import { usePathname, useRouter } from "next/navigation"

export default function DockNav() {
  const router = useRouter()
  const path = usePathname()
  const count = useSelector((state: RootState) =>
    state.basket.reduce((sum, row) => sum + row.quantity, 0)
  )
  const items = [
    {
      icon: <House />,
      active: path === "/",
      label: "Главная",
      onClick: () => router.push("/"),
    },
    {
      icon: <LayoutGrid />,
      active: path.startsWith("/catalog"),
      label: "Каталог",
      onClick: () => router.push("/catalog"),
    },
    {
      icon: <ShoppingCart />,
      active: path === "/basket",
      badge: count || undefined,
      label: "Корзина",
      onClick: () => router.push("/basket"),
    },
    {
      icon: <MapPin />,
      label: "Контакты",
      active: path === "/contacts",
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
