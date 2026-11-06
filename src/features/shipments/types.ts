import type { Order } from "@/shared/types/order";

export type ResponseStatus = "pending" | "accepted" | "declined";
export type OrderStatus = "open" | "assigned" | "cancelled";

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
  orderStatus: OrderStatus;
  status: ResponseStatus;
  priceRub: number | null;
};

export type ResponseNotice = {
  id: string;
  orderId: string;
  orderNumber: string;
  fromLabel: string;
  toLabel: string;
  carrierName: string;
  priceRub: number | null;
  readAt: string | null;
  createdAt: string;
};

export type ResponseNoticeList = {
  items: ResponseNotice[];
  unread: number;
};

export type AssignmentNotice = {
  id: string;
  orderId: string;
  orderNumber: string;
  fromLabel: string;
  toLabel: string;
  priceRub: number;
  readAt: string | null;
  createdAt: string;
};

export type AssignmentNoticeList = {
  items: AssignmentNotice[];
  unread: number;
};

export type OrderChatFile = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

export type OrderChatMessage = {
  id: string;
  body: string;
  createdAt: string;
  mine: boolean;
  file: OrderChatFile | null;
};

export type OrderChat = {
  orderId: string;
  orderNumber: string;
  fromLabel: string;
  toLabel: string;
  peerName: string;
  messages: OrderChatMessage[];
};

export type OrderChatSummary = {
  orderId: string;
  orderNumber: string;
  fromLabel: string;
  toLabel: string;
  peerName: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unread: number;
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
  cancelled: "Снята",
};
