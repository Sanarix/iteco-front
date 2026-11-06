"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { orderChatKey, orderChatsKey } from "@/features/shipments/api";
import { apiBaseUrl } from "@/shared/api/axios";
import { getToken } from "@/shared/auth/session";

function takeEvents(buffer: string, onOrder: (orderId: string) => void): string {
  const parts = buffer.split("\n\n");
  const rest = parts.pop() ?? "";
  for (const part of parts) {
    const data = part
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .join("\n");
    if (!data) {
      continue;
    }
    try {
      const payload = JSON.parse(data) as { orderId?: unknown };
      if (typeof payload.orderId === "string" && payload.orderId) {
        onOrder(payload.orderId);
      }
    } catch {
      // ignore a partial or foreign event
    }
  }
  return rest;
}

export function useChatStream(enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const controller = new AbortController();
    let stopped = false;
    let retryMs = 1_000;

    const refresh = (orderId?: string) => {
      void queryClient.invalidateQueries({ queryKey: orderChatsKey });
      if (orderId) {
        void queryClient.invalidateQueries({ queryKey: orderChatKey(orderId) });
      }
    };

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, ms);
        controller.signal.addEventListener(
          "abort",
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true },
        );
      });

    const connect = async () => {
      while (!stopped) {
        const token = getToken();
        if (!token) {
          await wait(retryMs);
          continue;
        }
        try {
          const response = await fetch(`${apiBaseUrl}/orders/chats/stream`, {
            headers: {
              Accept: "text/event-stream",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          });
          if (response.status === 401 || response.status === 403) {
            return;
          }
          if (!response.ok || !response.body) {
            throw new Error("stream");
          }
          retryMs = 1_000;
          refresh();
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          while (!stopped) {
            const { value, done } = await reader.read();
            if (done) {
              break;
            }
            buffer = takeEvents(buffer + decoder.decode(value, { stream: true }), refresh);
          }
        } catch (error) {
          if (stopped || controller.signal.aborted) {
            return;
          }
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
        }
        await wait(retryMs);
        retryMs = Math.min(retryMs * 2, 15_000);
      }
    };

    void connect();
    return () => {
      stopped = true;
      controller.abort();
    };
  }, [enabled, queryClient]);
}
