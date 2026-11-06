"use client";

import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { OrderChatButton } from "@/features/account/components/OrderChatButton";
import { fetchMyResponses, myResponsesKey } from "@/features/shipments/api";
import { responseStatusLabel, type MyResponse } from "@/features/shipments/types";
import { formatOrderNumber, formatPrice } from "@/shared/utils/formatOrder";

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Card = styled.article<{ $inactive?: boolean; $chosen?: boolean }>`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid
    ${({ $chosen, theme }) => ($chosen ? theme.colors.accentBlue : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};
  opacity: ${({ $inactive }) => ($inactive ? 0.72 : 1)};
`;

const Title = styled.div`
  font-size: 15px;
  font-weight: 600;
`;

const Meta = styled.div`
  margin-top: 4px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ChatAction = styled.div`
  margin-top: 12px;
`;

function responseCaption(response: MyResponse): { status: string; note?: string } {
  if (response.orderStatus === "cancelled") {
    return {
      status: "Перевозка снята",
      note:
        response.status === "accepted"
          ? "Вас выбирали, но грузоотправитель снял заявку."
          : "Заявка неактивна и скрыта из заказов.",
    };
  }
  if (response.status === "accepted") {
    return {
      status: "Вас выбрали",
      note: "Грузоотправитель одобрил ваш отклик. Этот груз повезёте вы.",
    };
  }
  if (response.status === "declined" && response.orderStatus === "assigned") {
    return { status: "Выбрали другого перевозчика" };
  }
  return { status: responseStatusLabel[response.status] };
}

export function MyResponses() {
  const query = useQuery({
    queryKey: myResponsesKey,
    queryFn: fetchMyResponses,
  });

  if (query.isLoading) {
    return <Card>Загружаем отклики…</Card>;
  }

  if (!query.data?.length) {
    return <Card>Вы ещё не откликались на заказы.</Card>;
  }

  return (
    <List>
      {query.data.map((response) => {
        const caption = responseCaption(response);
        return (
          <Card
            key={response.id}
            $inactive={response.orderStatus === "cancelled"}
            $chosen={response.status === "accepted" && response.orderStatus !== "cancelled"}
          >
            <Title>
              {response.fromLabel} — {response.toLabel}
            </Title>
            <Meta>
              {formatOrderNumber(response.orderNumber)} · {caption.status}
              {response.priceRub ? ` · ${formatPrice(response.priceRub)}` : ""}
            </Meta>
            {caption.note ? <Meta>{caption.note}</Meta> : null}
            {response.status === "accepted" && response.orderStatus !== "cancelled" ? (
              <ChatAction>
                <OrderChatButton orderId={response.orderId} />
              </ChatAction>
            ) : null}
          </Card>
        );
      })}
    </List>
  );
}
