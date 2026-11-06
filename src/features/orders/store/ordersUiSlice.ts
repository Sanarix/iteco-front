import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  emptyOrderFilters,
  type OrderFilters,
} from "@/shared/types/order";

export type ViewMode = "list" | "grid";

type OrdersUiState = {
  viewMode: ViewMode;
  appliedFilters: OrderFilters;
};

const initialState: OrdersUiState = {
  viewMode: "list",
  appliedFilters: emptyOrderFilters,
};

const ordersUiSlice = createSlice({
  name: "ordersUi",
  initialState,
  reducers: {
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload;
    },
    applyFilters(state, action: PayloadAction<OrderFilters>) {
      state.appliedFilters = action.payload;
    },
    resetFilters(state) {
      state.appliedFilters = emptyOrderFilters;
    },
  },
});

export const { setViewMode, applyFilters, resetFilters } =
  ordersUiSlice.actions;
export const ordersUiReducer = ordersUiSlice.reducer;
