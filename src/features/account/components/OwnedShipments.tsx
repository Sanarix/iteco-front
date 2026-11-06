"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "antd";
import styled from "styled-components";
import { acceptResponse, fetchOwnedOrders, ownedOrdersKey } from "@/features/shipments/api";
import {
  orderStatusLabel,
  responseStatusLabel,
  type OwnedOrder,
} from "@/features/shipments/types";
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

const Responses = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
`;

const ResponseRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 700px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const Name = styled.div`
  font-size: 14px;
  font-weight: 600;
`;

const Secondary = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Empty = styled.div`
  padding: 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

function ShipmentCard({ order }: { order: OwnedOrder }) {
  const queryClient = useQueryClient();
  const accept = useMutation({
    mutationFn: (responseId: string) => acceptResponse(order.id, responseId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ownedOrdersKey });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return (
    <Card>
      <Title>
        {order.from.label} — {order.to.label}
      </Title>
      <Meta>
        {formatOrderNumber(order.orderNumber)} · {order.cargoType} ·{" "}
        {formatPrice(order.priceRub)} · {orderStatusLabel[order.status]}
      </Meta>
      {order.responses.length === 0 ? (
        <Meta>Откликов пока нет</Meta>
      ) : (
        <Responses>
          {order.responses.map((response) => (
            <ResponseRow key={response.id}>
              <div>
                <Name>{response.carrierName}</Name>
                <Secondary>{response.carrierEmail}</Secondary>
                {response.comment ? <Secondary>{response.comment}</Secondary> : null}
                <Secondary>
                  {response.priceRub ? formatPrice(response.priceRub) : "Без своей цены"} ·{" "}
                  {responseStatusLabel[response.status]}
                </Secondary>
              </div>
              {order.status === "open" && response.status === "pending" ? (
                <Button
                  type="primary"
                  loading={accept.isPending && accept.variables === response.id}
                  onClick={() => accept.mutate(response.id)}
                >
                  Выбрать
                </Button>
              ) : null}
            </ResponseRow>
          ))}
        </Responses>
      )}
    </Card>
  );
}

export function OwnedShipments() {
  const query = useQuery({
    queryKey: ownedOrdersKey,
    queryFn: fetchOwnedOrders,
  });

  if (query.isLoading) {
    return <Empty>Загружаем перевозки…</Empty>;
  }

  if (!query.data?.length) {
    return <Empty>Пока нет своих перевозок. Опубликуйте первую выше.</Empty>;
  }

  return (
    <List>
      {query.data.map((order) => (
        <ShipmentCard key={order.id} order={order} />
      ))}
    </List>
  );
}
