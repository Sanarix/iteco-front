import type { Order } from "@/shared/types/order";

export type ResponseStatus = "pending" | "accepted" | "declined";
export type OrderStatus = "open" | "assigned";

export type CargoResponse = {
  id: string;
  carrierName: string;
  carrierEmail: string;
  comment: string;
  priceRub: number | null;
  status: ResponseStatus;
  createdAt: string;
};

export type OwnedOrder = Order & {
  status: OrderStatus;
  responses: CargoResponse[];
};

export type MyResponse = {
  id: string;
  orderId: string;
  orderNumber: string;
  fromLabel: string;
  toLabel: string;
  status: ResponseStatus;
  priceRub: number | null;
};

export type CreateShipmentInput = {
  fromLabel: string;
  toLabel: string;
  distanceKm: number;
  cargoType: string;
  weightT: number;
  volumeM3: number;
  loadingAt: string;
  bodyType: string;
  priceRub: number;
};

export const responseStatusLabel: Record<ResponseStatus, string> = {
  pending: "Ждёт решения",
  accepted: "Повезёт груз",
  declined: "Отклонён",
};

export const orderStatusLabel: Record<OrderStatus, string> = {
  open: "Ищет перевозчика",
  assigned: "Перевозчик выбран",
};
