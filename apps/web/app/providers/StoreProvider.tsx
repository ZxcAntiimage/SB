"use client"
import { Provider } from "react-redux"
import { createContext, useEffect, useState } from "react"
import { makeStore } from "@/shared/lib/redux/store"
import { restore, readBasket } from "@/features/basket/model/basketSlice"

export const BasketReady = createContext(false)
export default function StoreProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [store] = useState(makeStore)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const key = "silverboutique.basket.v1"
    try {
      store.dispatch(restore(readBasket(localStorage.getItem(key))))
    } catch {}
    setReady(true)
    return store.subscribe(() => {
      try {
        localStorage.setItem(key, JSON.stringify(store.getState().basket))
      } catch {}
    })
  }, [store])
  return (
    <Provider store={store}>
      <BasketReady.Provider value={ready}>{children}</BasketReady.Provider>
    </Provider>
  )
}
