
import { configureStore } from "@reduxjs/toolkit"
import {productReducer} from "@/entities/product"
export const makeStore: () => ReturnType<typeof configureStore> = () => {
    return configureStore({
        reducer: {
            product: productReducer
        }
    })
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore["getState"]>
export type AppDispatch = AppStore["dispatch"]