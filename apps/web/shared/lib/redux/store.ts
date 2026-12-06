import { configureStore } from "@reduxjs/toolkit"
import basket from "@/features/basket/model/basketSlice"
export const makeStore = () => configureStore({ reducer: { basket } })
export type Store = ReturnType<typeof makeStore>
export type RootState = ReturnType<Store["getState"]>
