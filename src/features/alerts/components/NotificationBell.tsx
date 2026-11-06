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
import {
  assignmentNoticesKey,
  fetchAssignmentNotices,
  fetchResponseNotices,
  markAssignmentNoticeRead,
  markOrderNoticesRead,
  responseNoticesKey,
} from "@/features/shipments/api";
import type { AssignmentNotice, ResponseNotice } from "@/features/shipments/types";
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
  const isCarrier = user?.role === "carrier";
  const isShipper = user?.role === "shipper";
  const carrierQuery = useQuery({
    queryKey: notificationsKey,
    queryFn: fetchNotifications,
    enabled: isCarrier,
  });
  const assignmentQuery = useQuery({
    queryKey: assignmentNoticesKey,
    queryFn: fetchAssignmentNotices,
    enabled: isCarrier,
    refetchInterval: 20_000,
  });
  const shipperQuery = useQuery({
    queryKey: responseNoticesKey,
    queryFn: fetchResponseNotices,
    enabled: isShipper,
    refetchInterval: 20_000,
  });

  if (!isCarrier && !isShipper) {
    return null;
  }

  const assignmentUnread = assignmentQuery.data?.unread ?? 0;
  const unread =
    (isShipper ? shipperQuery.data?.unread : (carrierQuery.data?.unread ?? 0) + assignmentUnread) ??
    0;
  const loading = isShipper
    ? shipperQuery.isLoading
    : carrierQuery.isLoading || assignmentQuery.isLoading;

  const openCarrierOrder = (item: ShipmentNotification) => {
    setOpen(false);
    if (!item.readAt) {
      void markNotificationRead(item.id).finally(() => {
        void queryClient.invalidateQueries({ queryKey: notificationsKey });
      });
    }
    router.push(`/account?tab=matches&order=${item.orderId}`);
  };

  const openAssignment = (item: AssignmentNotice) => {
    setOpen(false);
    if (!item.readAt) {
      void markAssignmentNoticeRead(item.id).finally(() => {
        void queryClient.invalidateQueries({ queryKey: assignmentNoticesKey });
      });
    }
    router.push("/account?tab=responses");
  };

  const openShipperOrder = (item: ResponseNotice) => {
    setOpen(false);
    void markOrderNoticesRead(item.orderId).finally(() => {
      void queryClient.invalidateQueries({ queryKey: responseNoticesKey });
    });
    router.push(`/account?order=${item.orderId}`);
  };

  const carrierItems = carrierQuery.data?.items ?? [];
  const assignmentItems = assignmentQuery.data?.items ?? [];
  const shipperItems = shipperQuery.data?.items ?? [];
  const carrierEmpty = carrierItems.length === 0 && assignmentItems.length === 0;

  const content = (
    <Panel>
      <Head>{isShipper ? "Отклики на перевозки" : "Уведомления"}</Head>
      {loading ? <Empty>Загружаем…</Empty> : null}
      {!loading && (isShipper ? shipperItems.length === 0 : carrierEmpty) ? (
        <Empty>
          {isShipper ? "Пока нет откликов." : "Пока нет уведомлений."}
        </Empty>
      ) : null}
      {isCarrier && assignmentItems.length > 0 ? (
        <List>
          {assignmentItems.slice(0, 8).map((item) => (
            <Item
              key={item.id}
              type="button"
              $unread={!item.readAt}
              onClick={() => openAssignment(item)}
            >
              <ItemTitle>Вас выбрали</ItemTitle>
              <ItemMeta>
                {item.fromLabel} — {item.toLabel}
                {` · ${formatPrice(item.priceRub)}`}
              </ItemMeta>
            </Item>
          ))}
        </List>
      ) : null}
      {isShipper && shipperItems.length > 0 ? (
        <List>
          {shipperItems.slice(0, 8).map((item) => (
            <Item
              key={item.id}
              type="button"
              $unread={!item.readAt}
              onClick={() => openShipperOrder(item)}
            >
              <ItemTitle>
                {item.fromLabel} — {item.toLabel}
              </ItemTitle>
              <ItemMeta>
                {item.carrierName} откликнулся
                {item.priceRub ? ` · ${formatPrice(item.priceRub)}` : ""}
              </ItemMeta>
            </Item>
          ))}
        </List>
      ) : null}
      {isCarrier && carrierItems.length > 0 ? (
        <List>
          {carrierItems.slice(0, 8).map((item) => (
            <Item
              key={item.orderId}
              type="button"
              $unread={!item.readAt}
              onClick={() => openCarrierOrder(item)}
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
