"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Modal } from "antd";
import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { readApiError } from "@/features/auth/api/authApi";
import {
  fetchOrderChat,
  orderChatKey,
  orderChatsKey,
  sendOrderMessage,
} from "@/features/shipments/api";
import type { OrderChatSummary } from "@/features/shipments/types";
import { formatOrderNumber } from "@/shared/utils/formatOrder";

const Shell = styled.div<{ $tall?: boolean }>`
  display: flex;
  flex-direction: column;
  flex: ${({ $tall }) => ($tall ? "1 1 auto" : "0 0 auto")};
  min-height: ${({ $tall }) => ($tall ? "0" : "auto")};
  height: ${({ $tall }) => ($tall ? "100%" : "auto")};
`;

const Thread = styled.div<{ $tall?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: ${({ $tall }) => ($tall ? "1 1 auto" : "0 1 auto")};
  max-height: ${({ $tall }) => ($tall ? "none" : "360px")};
  min-height: ${({ $tall }) => ($tall ? "0" : "180px")};
  overflow: auto;
  padding: 4px 2px 12px;
`;

const Bubble = styled.div<{ $mine?: boolean }>`
  align-self: ${({ $mine }) => ($mine ? "flex-end" : "flex-start")};
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 12px;
  background: ${({ $mine, theme }) => ($mine ? theme.colors.accentBlue : theme.colors.pageBg)};
  color: ${({ $mine, theme }) => ($mine ? "#fff" : theme.colors.text)};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const Time = styled.div<{ $mine?: boolean }>`
  margin-top: 4px;
  font-size: 11px;
  color: ${({ $mine }) => ($mine ? "rgba(255, 255, 255, 0.8)" : "#9ca3af")};
`;

const Empty = styled.div`
  margin: auto;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
`;

const Composer = styled.form`
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  align-items: flex-end;
  margin-top: auto;
  padding-top: 12px;
`;

const Route = styled.div`
  margin-bottom: 12px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

function formatMessageTime(value: string): string {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type ThreadProps = {
  orderId: string;
  tall?: boolean;
  showHeading?: boolean;
};

export function OrderChatThread({ orderId, tall = false, showHeading = true }: ThreadProps) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const threadRef = useRef<HTMLDivElement>(null);
  const chat = useQuery({
    queryKey: orderChatKey(orderId),
    queryFn: () => fetchOrderChat(orderId),
  });
  const send = useMutation({
    mutationFn: (body: string) => sendOrderMessage(orderId, body),
    onSuccess: async () => {
      setText("");
      await queryClient.invalidateQueries({ queryKey: orderChatKey(orderId) });
      await queryClient.invalidateQueries({ queryKey: orderChatsKey });
    },
    onError: (error) => {
      message.error(readApiError(error, "Не удалось отправить сообщение"));
    },
  });

  const messages = chat.data?.messages ?? [];
  const lastMessageId = messages.at(-1)?.id;
  const readToken = useRef<string | null>(null);

  useEffect(() => {
    if (!chat.isSuccess) {
      return;
    }
    const token = `${orderId}:${lastMessageId ?? "empty"}`;
    if (readToken.current === token) {
      return;
    }
    readToken.current = token;
    void queryClient.invalidateQueries({ queryKey: orderChatsKey });
  }, [chat.isSuccess, lastMessageId, orderId, queryClient]);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) {
      return;
    }
    thread.scrollTop = thread.scrollHeight;
  }, [lastMessageId, messages.length, orderId]);

  const submit = () => {
    const body = text.trim();
    if (!body || send.isPending) {
      return;
    }
    send.mutate(body);
  };

  return (
    <Shell $tall={tall}>
      {showHeading && chat.data ? (
        <Route>
          {chat.data.peerName} · {formatOrderNumber(chat.data.orderNumber)}
          <br />
          {chat.data.fromLabel} — {chat.data.toLabel}
        </Route>
      ) : null}
      <Thread ref={threadRef} $tall={tall}>
        {chat.isLoading ? <Empty>Загружаем переписку…</Empty> : null}
        {chat.isError ? <Empty>Не удалось открыть чат по этому заказу.</Empty> : null}
        {chat.isSuccess && messages.length === 0 ? (
          <Empty>Сообщений пока нет. Напишите первое.</Empty>
        ) : null}
        {messages.map((item) => (
          <Bubble key={item.id} $mine={item.mine}>
            {item.body}
            <Time $mine={item.mine}>{formatMessageTime(item.createdAt)}</Time>
          </Bubble>
        ))}
      </Thread>
      <Composer
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Input.TextArea
          value={text}
          autoSize={{ minRows: 1, maxRows: 4 }}
          maxLength={1000}
          placeholder="Сообщение"
          onChange={(event) => setText(event.target.value)}
          onPressEnter={(event) => {
            if (!event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
        />
        <Button type="primary" htmlType="submit" loading={send.isPending} disabled={!text.trim()}>
          Отправить
        </Button>
      </Composer>
    </Shell>
  );
}

type ButtonProps = {
  orderId: string;
  label?: string;
};

export function OrderChatButton({ orderId, label = "Связь с грузоотправителем" }: ButtonProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const chat = useQuery({
    queryKey: orderChatKey(orderId),
    queryFn: () => fetchOrderChat(orderId),
    enabled: open,
  });
  useEffect(() => {
    if (!open) {
      return;
    }
    queryClient.setQueryData<OrderChatSummary[]>(orderChatsKey, (current) =>
      current?.map((item) => (item.orderId === orderId ? { ...item, unread: 0 } : item)),
    );
  }, [open, orderId, queryClient]);

  const title = chat.data
    ? `${chat.data.peerName} · ${formatOrderNumber(chat.data.orderNumber)}`
    : "Чат по заказу";

  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Modal
        title={title}
        open={open}
        footer={null}
        destroyOnHidden
        onCancel={() => setOpen(false)}
      >
        {open ? <OrderChatThread orderId={orderId} showHeading={false} /> : null}
      </Modal>
    </>
  );
}
