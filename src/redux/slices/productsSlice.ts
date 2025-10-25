import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { InitialState, Product } from "../../types/productsType";

const initialState: InitialState = {
  products: [],
  cart: [],
};

const productSlice = createSlice({
  name: "productsSlice",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
    setCart: (state, action: PayloadAction<Product>) => {
      state.cart = [...state.cart, action.payload];
    },
    clearCart: (state) => {
      state.cart = [];
    },
    // NUEVO: eliminar por cartDocId
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.cart = state.cart.filter((p) => p.cartDocId !== action.payload);
    },
  },
});

export const { setProducts, setCart, clearCart, removeFromCart } =
  productSlice.actions;
export default productSlice.reducer;
