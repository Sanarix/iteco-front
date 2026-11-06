import { apiClient } from "@/shared/api/axios";
import type { NotificationList, ShipmentWatch, WatchInput } from "./types";

export const watchesKey = ["alerts", "watches"] as const;
export const notificationsKey = ["alerts", "notifications"] as const;

export async function createWatch(input: WatchInput): Promise<ShipmentWatch> {
  const { data } = await apiClient.post<ShipmentWatch>("/watches", input);
  return data;
}

export async function fetchWatches(): Promise<ShipmentWatch[]> {
  const { data } = await apiClient.get<ShipmentWatch[]>("/watches");
  return data;
}

export async function setWatchActive(id: string, active: boolean): Promise<ShipmentWatch> {
  const { data } = await apiClient.patch<ShipmentWatch>(`/watches/${id}`, { active });
  return data;
}

export async function deleteWatch(id: string): Promise<void> {
  await apiClient.delete(`/watches/${id}`);
}

export async function fetchNotifications(): Promise<NotificationList> {
  const { data } = await apiClient.get<NotificationList>("/notifications");
  return data;
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiClient.post(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post("/notifications/read-all");
}
