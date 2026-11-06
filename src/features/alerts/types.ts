export type ShipmentWatch = {
  id: string;
  from: string;
  to: string;
  cargoType: string;
  bodyType: string;
  loadingDate: string;
  distanceMax: number | null;
  weightMin: number | null;
  weightMax: number | null;
  volumeMin: number | null;
  volumeMax: number | null;
  priceMin: number | null;
  active: boolean;
  createdAt: string;
};

export type WatchInput = {
  from: string;
  to: string;
  cargoType: string;
  bodyType: string;
  loadingDate: string;
  distanceMax: number | null;
  weightMin: number | null;
  weightMax: number | null;
  volumeMin: number | null;
  volumeMax: number | null;
  priceMin: number | null;
};

export type ShipmentNotification = {
  id: string;
  orderId: string;
  orderNumber: string;
  fromLabel: string;
  toLabel: string;
  cargoType: string;
  bodyType: string;
  loadingAt: string;
  priceRub: number;
  vatRub: number;
  weightT: number;
  volumeM3: number;
  distanceKm: number;
  status: "open" | "assigned" | "cancelled";
  chosen: boolean;
  readAt: string | null;
  createdAt: string;
};

export type NotificationList = {
  items: ShipmentNotification[];
  unread: number;
};
