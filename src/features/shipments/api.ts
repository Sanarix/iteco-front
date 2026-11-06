import { apiClient } from "@/shared/api/axios";
import type { Order } from "@/shared/types/order";
import type {
  CreateShipmentInput,
  MyResponse,
  OwnedOrder,
} from "./types";

export const myResponsesKey = ["responses", "mine"] as const;
export const ownedOrdersKey = ["shipments", "mine"] as const;

export async function createShipment(input: CreateShipmentInput): Promise<Order> {
  const { data } = await apiClient.post<Order>("/orders", input);
  return data;
}

export async function fetchOwnedOrders(): Promise<OwnedOrder[]> {
  const { data } = await apiClient.get<OwnedOrder[]>("/orders/mine");
  return data;
}

export async function fetchMyResponses(): Promise<MyResponse[]> {
  const { data } = await apiClient.get<MyResponse[]>("/orders/responses/mine");
  return data;
}

export async function sendResponse(
  orderId: string,
  input: { comment: string; priceRub: number | null },
): Promise<void> {
  await apiClient.post(`/orders/${orderId}/responses`, input);
}

export async function acceptResponse(
  orderId: string,
  responseId: string,
): Promise<void> {
  await apiClient.post(`/orders/${orderId}/responses/${responseId}/accept`);
}
