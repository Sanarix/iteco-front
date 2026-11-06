import { configureStore } from "@reduxjs/toolkit";
import { ordersUiReducer } from "@/features/orders/store/ordersUiSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      ordersUi: ordersUiReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
