"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchOrderChats, orderChatsKey } from "@/features/shipments/api";

export function useOrderChats(enabled = true) {
  return useQuery({
    queryKey: orderChatsKey,
    queryFn: fetchOrderChats,
    enabled,
  });
}

export function totalUnread(
  chats: { orderId: string; unread: number }[] | undefined,
  exceptOrderId?: string | null,
): number {
  return (chats ?? []).reduce((sum, chat) => {
    if (exceptOrderId && chat.orderId === exceptOrderId) {
      return sum;
    }
    return sum + chat.unread;
  }, 0);
}
