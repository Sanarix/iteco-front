export type OrderLocation = {
  city: string;
  region: string;
  label: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  from: OrderLocation;
  to: OrderLocation;
  distanceKm: number;
  extraStops: number;
  cargoType: string;
  weightT: number;
  volumeM3: number;
  loadingAt: string;
  bodyType: string;
  priceRub: number;
  vatRub: number;
};

export type OrderFilters = {
  search: string;
  from: string;
  to: string;
  loadingDate: string;
  distanceMax: string;
};

export const emptyOrderFilters: OrderFilters = {
  search: "",
  from: "",
  to: "",
  loadingDate: "",
  distanceMax: "",
};

export type OrdersPageResponse = {
  items: Order[];
  nextPage: number | null;
  hasMore: boolean;
  total: number;
};
