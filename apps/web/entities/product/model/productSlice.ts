import { createSlice } from "@reduxjs/toolkit";

interface ProductState {
    searchquery: string;
}
const initialState: ProductState = { 
    searchquery: ""
};

export const productSlice = createSlice({
    name: 'product',
    initialState,
    reducers: {
        setsearchquery(state, action) {
            state.searchquery = action.payload;
        }
        
    },
});

export const { setsearchquery } = productSlice.actions;
export const productReducer = productSlice.reducer;