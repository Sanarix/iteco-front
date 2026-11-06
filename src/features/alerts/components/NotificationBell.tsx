"use client";

import { BellOutlined } from "@ant-design/icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Popover } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styled from "styled-components";
import {
  fetchNotifications,
  markNotificationRead,
  notificationsKey,
} from "@/features/alerts/api";
import type { ShipmentNotification } from "@/features/alerts/types";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { formatOrderNumber, formatPrice } from "@/shared/utils/formatOrder";

const BellButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font-size: 16px;
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.textMuted};
  }
`;

const Panel = styled.div`
  width: min(360px, 80vw);
`;

const Head = styled.div`
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 700;
`;

const Empty = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Item = styled.button<{ $unread?: boolean }>`
  display: block;
  width: 100%;
  margin: 0;
  padding: 8px 4px;
  border: 0;
  border-left: 3px solid
    ${({ $unread, theme }) => ($unread ? theme.colors.primary : "transparent")};
  background: transparent;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.pageBg};
  }
`;

const ItemTitle = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const ItemMeta = styled.div`
  margin-top: 2px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  max-height: 360px;
  overflow: auto;
`;

export function NotificationBell() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const query = useQuery({
    queryKey: notificationsKey,
    queryFn: fetchNotifications,
    enabled: user?.role === "carrier",
  });

  if (user?.role !== "carrier") {
    return null;
  }

  const unread = query.data?.unread ?? 0;
  const items = query.data?.items ?? [];

  const openOrder = (item: ShipmentNotification) => {
    setOpen(false);
    if (!item.readAt) {
      void markNotificationRead(item.id).finally(() => {
        void queryClient.invalidateQueries({ queryKey: notificationsKey });
      });
    }
    router.push(`/account?tab=matches&order=${item.orderId}`);
  };

  const content = (
    <Panel>
      <Head>Заявки по подпискам</Head>
      {query.isLoading ? <Empty>Загружаем…</Empty> : null}
      {!query.isLoading && items.length === 0 ? (
        <Empty>Пока нет заявок по вашим условиям.</Empty>
      ) : null}
      {items.length > 0 ? (
        <List>
          {items.slice(0, 8).map((item) => (
            <Item
              key={item.orderId}
              type="button"
              $unread={!item.readAt}
              onClick={() => openOrder(item)}
            >
              <ItemTitle>
                {item.fromLabel} — {item.toLabel}
              </ItemTitle>
              <ItemMeta>
                {formatOrderNumber(item.orderNumber)} · {formatPrice(item.priceRub)}
              </ItemMeta>
            </Item>
          ))}
        </List>
      ) : null}
    </Panel>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="bottomRight"
    >
      <Badge count={unread} size="small">
        <BellButton type="button" aria-label={`Уведомления: ${unread}`}>
          <BellOutlined />
        </BellButton>
      </Badge>
    </Popover>
  );
}
