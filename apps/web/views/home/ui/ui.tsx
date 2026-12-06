import { Header } from "@/widget/header"
import { About } from "@/widget/about"
import { FastCategories } from "@/widget/fast-categories"
import { Footer } from "@/widget/footer"
import { Hero } from "@/widget/hero"
import { Info } from "@/widget/info"
import { Rating } from "@/widget/rating"
import "./home.css"

export default function HomePage() {
  return (
    <div className="boutique-home">
      <div className="boutique-home__shell">
        <Header />
        <Hero />
        <FastCategories />
        <About />
      </div>
      <Rating className="boutique-home__rating" />
      <div className="boutique-home__shell">
        <Info />
      </div>
      <Footer />
    </div>
  )
}
