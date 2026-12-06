import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { Product } from "@/entities/product/model/types"

export type Line = Pick<Product, "id" | "name" | "price"> & { quantity: number }
export function readBasket(value: string | null): Line[] {
  if (!value) return []
  const data: unknown = JSON.parse(value)
  if (!Array.isArray(data)) return []
  return data.filter(
    (row) =>
      row &&
      typeof row.id === "string" &&
      typeof row.name === "string" &&
      Number.isFinite(row.price) &&
      row.price >= 0 &&
      Number.isSafeInteger(row.quantity) &&
      row.quantity > 0
  )
}
const slice = createSlice({
  name: "basket",
  initialState: [] as Line[],
  reducers: {
    restore: (_, action: PayloadAction<Line[]>) => action.payload,
    add: (state, { payload }: PayloadAction<Product>) => {
      const line = state.find((row) => row.id === payload.id)
      if (line) line.quantity++
      else
        state.push({
          id: payload.id,
          name: payload.name,
          price: payload.price,
          quantity: 1,
        })
    },
    quantity: (
      state,
      { payload }: PayloadAction<{ id: string; value: number }>
    ) => {
      const line = state.find((row) => row.id === payload.id)
      if (line && payload.value > 0) line.quantity = payload.value
      else return state.filter((row) => row.id !== payload.id)
    },
    purchased: (state, { payload }: PayloadAction<Line[]>) => {
      const ordered = new Map(payload.map(row => [row.id, row.quantity]))
      return state.flatMap(line => {
        const remaining = line.quantity - (ordered.get(line.id) ?? 0)
        return remaining > 0 ? [{ ...line, quantity: remaining }] : []
      })
    },
  },
})
export const { restore, add, quantity, purchased } = slice.actions
export default slice.reducer
