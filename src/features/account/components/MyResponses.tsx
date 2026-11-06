"use client";

import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { fetchMyResponses, myResponsesKey } from "@/features/shipments/api";
import { responseStatusLabel } from "@/features/shipments/types";
import { formatOrderNumber, formatPrice } from "@/shared/utils/formatOrder";

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Card = styled.article`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};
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
      {query.data.map((response) => (
        <Card key={response.id}>
          <Title>
            {response.fromLabel} — {response.toLabel}
          </Title>
          <Meta>
            {formatOrderNumber(response.orderNumber)} · {responseStatusLabel[response.status]}
            {response.priceRub ? ` · ${formatPrice(response.priceRub)}` : ""}
          </Meta>
        </Card>
      ))}
    </List>
  );
}
