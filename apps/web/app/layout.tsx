import "@workspace/ui/globals.css"
import "./shop.css"
import "./glass.css"
import { ThemeProvider } from "@/components/theme-provider"
import StoreProvider from "./providers/StoreProvider"
import { DockNav } from "@/widget/dock"
import { origin, brand } from "@/lib/seo"
export const metadata = {
  metadataBase: new URL(origin),
  title: { default: brand, template: "%s · Silver Boutique" },
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <StoreProvider>
            {children}
            <nav
              aria-label="Основная навигация"
              className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center"
            >
              <div className="pointer-events-auto">
                <DockNav />
              </div>
            </nav>
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
