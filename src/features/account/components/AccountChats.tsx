"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import styled from "styled-components";
import { UnreadCount } from "@/features/account/components/UnreadCount";
import { OrderChatThread } from "@/features/account/components/OrderChatButton";
import { useOrderChats } from "@/features/account/useOrderChats";
import { orderChatsKey } from "@/features/shipments/api";
import type { OrderChatSummary } from "@/features/shipments/types";
import { formatOrderNumber } from "@/shared/utils/formatOrder";

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(260px, 340px) minmax(0, 1fr);
  gap: 16px;
  align-items: stretch;
  height: calc(100vh - 252px);
  min-height: 560px;

  @media (max-width: 800px) {
    grid-template-columns: 1fr;
    height: auto;
    min-height: 0;
  }
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  overflow: auto;
`;

const Item = styled.button<{ $active?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.accentBlue : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.card};
  text-align: left;
  cursor: pointer;
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Name = styled.div<{ $unread?: boolean }>`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: ${({ $unread }) => ($unread ? 800 : 700)};
  color: ${({ theme }) => theme.colors.text};
`;

const Route = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Preview = styled.div<{ $unread?: boolean }>`
  font-size: 13px;
  font-weight: ${({ $unread }) => ($unread ? 600 : 400)};
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const Panel = styled.section`
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  padding: 16px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};

  @media (max-width: 800px) {
    height: calc(100vh - 240px);
    min-height: 520px;
  }
`;

const Placeholder = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 240px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 14px;
  text-align: center;
`;

function formatPreviewTime(value: string): string {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function clearUnread(queryClient: ReturnType<typeof useQueryClient>, orderId: string) {
  queryClient.setQueryData<OrderChatSummary[]>(orderChatsKey, (current) =>
    current?.map((chat) => (chat.orderId === orderId ? { ...chat, unread: 0 } : chat)),
  );
}

export function AccountChats() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const selectedId = searchParams.get("chat");
  const query = useOrderChats();

  const select = (orderId: string) => {
    clearUnread(queryClient, orderId);
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "chats");
    next.set("chat", orderId);
    router.replace(`/account?${next.toString()}`);
  };

  if (query.isLoading) {
    return <Panel>Загружаем чаты…</Panel>;
  }

  if (query.isError) {
    return <Panel>Не удалось загрузить чаты.</Panel>;
  }

  const chats = query.data ?? [];
  if (chats.length === 0) {
    return (
      <Panel>
        <Placeholder>
          Чатов пока нет. Переписка появится, когда по заказу выберут перевозчика.
        </Placeholder>
      </Panel>
    );
  }

  const selected = chats.some((chat) => chat.orderId === selectedId) ? selectedId : null;

  return (
    <Layout>
      <List>
        {chats.map((chat) => {
          const unread = chat.orderId === selected ? 0 : chat.unread;
          return (
            <Item
              key={chat.orderId}
              type="button"
              $active={chat.orderId === selected}
              aria-label={
                unread > 0 ? `${chat.peerName}, непрочитанных: ${unread}` : chat.peerName
              }
              onClick={() => select(chat.orderId)}
            >
              <Head>
                <Name $unread={unread > 0}>{chat.peerName}</Name>
                <UnreadCount count={unread} />
              </Head>
              <Route>
                {formatOrderNumber(chat.orderNumber)} · {chat.fromLabel} — {chat.toLabel}
              </Route>
              <Preview $unread={unread > 0}>
                {chat.lastMessage ?? "Нет сообщений"}
                {chat.lastMessageAt ? ` · ${formatPreviewTime(chat.lastMessageAt)}` : ""}
              </Preview>
            </Item>
          );
        })}
      </List>
      <Panel>
        {selected ? (
          <OrderChatThread orderId={selected} tall />
        ) : (
          <Placeholder>Выберите чат.</Placeholder>
        )}
      </Panel>
    </Layout>
  );
}
