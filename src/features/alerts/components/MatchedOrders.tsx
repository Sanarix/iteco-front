"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button } from "antd";
import { useEffect, useRef } from "react";
import styled from "styled-components";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationsKey,
} from "@/features/alerts/api";
import { OrderChatButton } from "@/features/account/components/OrderChatButton";
import { readApiError } from "@/features/auth/api/authApi";
import { RespondButton } from "@/features/orders/components/RespondButton";
import { orderStatusLabel } from "@/features/shipments/types";
import {
  formatLoadingDate,
  formatOrderNumber,
  formatPrice,
} from "@/shared/utils/formatOrder";

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const Card = styled.article<{ $unread?: boolean; $focus?: boolean }>`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid
    ${({ $focus, theme }) => ($focus ? theme.colors.accentBlue : theme.colors.border)};
  border-left: 3px solid
    ${({ $unread, $focus, theme }) =>
      $focus
        ? theme.colors.accentBlue
        : $unread
          ? theme.colors.primary
          : theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};
`;

const Title = styled.div`
  font-size: 16px;
  font-weight: 700;
`;

const Meta = styled.div`
  margin-top: 4px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
`;

const Price = styled.div`
  font-size: 20px;
  font-weight: 700;
`;

const Vat = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.vat};
`;

const Closed = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ClosedRow = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
`;

type Props = {
  focusOrderId?: string | null;
};

export function MatchedOrders({ focusOrderId }: Props) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: notificationsKey,
    queryFn: fetchNotifications,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: notificationsKey });

  const markAll = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: invalidate,
    onError: (error) => {
      message.error(readApiError(error, "Не удалось отметить уведомления"));
    },
  });

  const items = query.data?.items ?? [];
  const focused = items.find((item) => item.orderId === focusOrderId);
  const marked = useRef(new Set<string>());

  useEffect(() => {
    if (!focusOrderId) {
      return;
    }
    document.getElementById(`matched-${focusOrderId}`)?.scrollIntoView({
      block: "center",
    });
  }, [focusOrderId, items]);

  useEffect(() => {
    if (!focused || focused.readAt || marked.current.has(focused.id)) {
      return;
    }
    marked.current.add(focused.id);
    void markNotificationRead(focused.id)
      .then(() => queryClient.invalidateQueries({ queryKey: notificationsKey }))
      .catch(() => {
        marked.current.delete(focused.id);
      });
  }, [focused, queryClient]);

  if (query.isLoading) {
    return <Card>Загружаем заявки…</Card>;
  }

  if (query.isError) {
    return <Card>Не удалось загрузить заявки.</Card>;
  }

  if (items.length === 0) {
    return (
      <Card>
        Пока нет заявок по вашим условиям. Подписку можно создать на странице
        заказов.
      </Card>
    );
  }

  return (
    <List>
      {(query.data?.unread ?? 0) > 0 ? (
        <Toolbar>
          <Button type="link" loading={markAll.isPending} onClick={() => markAll.mutate()}>
            Прочитать все
          </Button>
        </Toolbar>
      ) : null}
      {items.map((item) => (
        <Card
          key={item.orderId}
          id={`matched-${item.orderId}`}
          $unread={!item.readAt}
          $focus={item.orderId === focusOrderId}
        >
          <Title>
            {item.fromLabel} — {item.toLabel}
          </Title>
          <Meta>
            {formatOrderNumber(item.orderNumber)} · {item.cargoType} · {item.bodyType}
          </Meta>
          <Meta>
            {item.weightT} т / {item.volumeM3} м³ · {item.distanceKm} км
          </Meta>
          <Meta>Погрузка {formatLoadingDate(item.loadingAt)}</Meta>
          <Footer>
            <div>
              <Price>{formatPrice(item.priceRub)}</Price>
              <Vat>НДС 20% {formatPrice(item.vatRub)}</Vat>
            </div>
            {item.status === "open" ? (
              <RespondButton
                orderId={item.orderId}
                orderNumber={item.orderNumber}
                variant="card"
              />
            ) : (
              <ClosedRow>
                <Closed>
                  {item.status === "cancelled"
                    ? "Перевозка снята"
                    : item.status === "assigned" && item.chosen
                      ? "Вас выбрали"
                      : item.status === "assigned"
                        ? "Выбрали другого перевозчика"
                        : orderStatusLabel[item.status]}
                </Closed>
                {item.status === "assigned" && item.chosen ? (
                  <OrderChatButton orderId={item.orderId} />
                ) : null}
              </ClosedRow>
            )}
          </Footer>
        </Card>
      ))}
    </List>
  );
}
