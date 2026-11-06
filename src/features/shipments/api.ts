import { apiClient } from "@/shared/api/axios";
import type { Order } from "@/shared/types/order";
import type {
  CreateShipmentInput,
  MyResponse,
  OwnedOrder,
  AssignmentNoticeList,
  OrderChat,
  OrderChatMessage,
  OrderChatSummary,
  ResponseNoticeList,
} from "./types";

export const myResponsesKey = ["responses", "mine"] as const;
export const ownedOrdersKey = ["shipments", "mine"] as const;
export const responseNoticesKey = ["responses", "notices"] as const;
export const assignmentNoticesKey = ["responses", "assignments"] as const;

export async function createShipment(input: CreateShipmentInput): Promise<Order> {
  const { data } = await apiClient.post<Order>("/orders", input);
  return data;
}

export async function updateShipment(
  id: string,
  input: CreateShipmentInput,
): Promise<Order> {
  const { data } = await apiClient.patch<Order>(`/orders/${id}`, input);
  return data;
}

export async function cancelShipment(id: string): Promise<void> {
  await apiClient.delete(`/orders/${id}`);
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

export async function fetchResponseNotices(): Promise<ResponseNoticeList> {
  const { data } = await apiClient.get<ResponseNoticeList>("/orders/response-notices");
  return data;
}

export async function markOrderNoticesRead(orderId: string): Promise<void> {
  await apiClient.post(`/orders/response-notices/order/${orderId}/read`);
}

export async function fetchAssignmentNotices(): Promise<AssignmentNoticeList> {
  const { data } = await apiClient.get<AssignmentNoticeList>("/orders/assignment-notices");
  return data;
}

export async function markAssignmentNoticeRead(id: string): Promise<void> {
  await apiClient.post(`/orders/assignment-notices/${id}/read`);
}

export const orderChatsKey = ["orders", "chats"] as const;

export async function fetchOrderChats(): Promise<OrderChatSummary[]> {
  const { data } = await apiClient.get<OrderChatSummary[]>("/orders/chats");
  return data;
}

export function orderChatKey(orderId: string) {
  return ["orders", orderId, "messages"] as const;
}

export async function fetchOrderChat(orderId: string): Promise<OrderChat> {
  const { data } = await apiClient.get<OrderChat>(`/orders/${orderId}/messages`);
  return data;
}

export async function sendOrderMessage(
  orderId: string,
  body: string,
  file?: File | null,
): Promise<OrderChatMessage> {
  if (file) {
    const form = new FormData();
    form.append("body", body);
    form.append("file", file, file.name);
    const { data } = await apiClient.post<OrderChatMessage>(
      `/orders/${orderId}/messages`,
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  }
  const { data } = await apiClient.post<OrderChatMessage>(`/orders/${orderId}/messages`, {
    body,
  });
  return data;
}

export async function downloadOrderFile(
  orderId: string,
  messageId: string,
  fileName: string,
): Promise<void> {
  const response = await apiClient.get<Blob>(
    `/orders/${orderId}/messages/${messageId}/file`,
    { responseType: "blob" },
  );
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
