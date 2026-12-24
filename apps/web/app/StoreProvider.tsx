"use client"
import { restore } from "@/features/basket/model/basketSlice"
import { useEffect } from "react"
import { useState } from "react"
import { Provider } from "react-redux"
import { makeStore, AppStore } from "@/shared/lib/store"

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [store] = useState<AppStore>(makeStore)
  // A streamed route may hydrate after the basket has been restored locally.
  const [serverState] = useState(() => store.getState())

  useEffect(() => {
    const key = "sb-basket-v1"
    try {
      store.dispatch(restore(JSON.parse(localStorage.getItem(key) || "{}")))
    } catch {
      /* При запрете localStorage корзина работает в памяти. */
    }
    return store.subscribe(() => {
      try {
        localStorage.setItem(key, JSON.stringify(store.getState().basket))
      } catch {
        /* При запрете localStorage корзина работает в памяти. */
      }
    })
  }, [store])
  return (
    <Provider store={store} serverState={serverState}>
      {children}
    </Provider>
  )
}
