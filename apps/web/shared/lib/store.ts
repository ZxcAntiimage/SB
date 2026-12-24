import basket from "@/features/basket/model/basketSlice"

import { configureStore } from "@reduxjs/toolkit"
import { productReducer } from "@/entities/product"
export const makeStore = () => {
  return configureStore({
    reducer: {
      basket,
      product: productReducer,
    },
  })
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore["getState"]>
export type AppDispatch = AppStore["dispatch"]
