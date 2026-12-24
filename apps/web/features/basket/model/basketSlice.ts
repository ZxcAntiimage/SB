import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getProduct } from "@/entities/product/api/getProducts"
type Basket = Record<string, number>
const slice = createSlice({
  name: "basket",
  initialState: {} as Basket,
  reducers: {
    restore(_, a: PayloadAction<Basket>) {
      return Object.fromEntries(
        Object.entries(a.payload).filter(
          ([id, n]) => getProduct(id) && Number.isInteger(n) && n > 0 && n <= 20
        )
      )
    },
    change(
      state,
      { payload: { id, n } }: PayloadAction<{ id: string; n: number }>
    ) {
      if (n <= 0) delete state[id]
      else state[id] = Math.min(20, n)
    },
    clear: () => ({}),
  },
})
export const { restore, change, clear } = slice.actions
export default slice.reducer
