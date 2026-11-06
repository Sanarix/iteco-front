"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Modal, Popconfirm } from "antd";
import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  CreateShipmentForm,
  shipmentToFormValues,
} from "@/features/account/components/CreateShipmentForm";
import { OrderChatButton } from "@/features/account/components/OrderChatButton";
import { readApiError } from "@/features/auth/api/authApi";
import {
  acceptResponse,
  cancelShipment,
  fetchOwnedOrders,
  markOrderNoticesRead,
  ownedOrdersKey,
  responseNoticesKey,
} from "@/features/shipments/api";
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

const Card = styled.article<{ $inactive?: boolean; $focus?: boolean }>`
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid
    ${({ $focus, theme }) => ($focus ? theme.colors.accentBlue : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};
  opacity: ${({ $inactive }) => ($inactive ? 0.72 : 1)};
`;

const Head = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
`;

const Title = styled.div`
  font-size: 15px;
  font-weight: 600;
`;

const CardActions = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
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

function ShipmentCard({ order, focused }: { order: OwnedOrder; focused: boolean }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const inactive = order.status === "cancelled";
  const accept = useMutation({
    mutationFn: (responseId: string) => acceptResponse(order.id, responseId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ownedOrdersKey });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
  const cancel = useMutation({
    mutationFn: () => cancelShipment(order.id),
    onSuccess: async () => {
      message.success("Перевозка снята с публикации");
      await queryClient.invalidateQueries({ queryKey: ownedOrdersKey });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      message.error(readApiError(error, "Не удалось удалить перевозку"));
    },
  });

  return (
    <Card id={`shipment-${order.id}`} $inactive={inactive} $focus={focused}>
      <Head>
        <Title>
          {order.from.label} — {order.to.label}
        </Title>
        {inactive ? null : (
          <CardActions>
            {order.status === "open" ? (
              <Button size="small" onClick={() => setEditing(true)}>
                Изменить
              </Button>
            ) : null}
            {order.status === "assigned" ? (
              <OrderChatButton orderId={order.id} label="Связь с перевозчиком" />
            ) : null}
            <Popconfirm
              title="Удалить перевозку?"
              description="Она пропадёт из заказов. Если на неё уже откликнулись, у перевозчика она останется в откликах и станет неактивной."
              okText="Удалить"
              cancelText="Оставить"
              okButtonProps={{ danger: true }}
              onConfirm={() => cancel.mutate()}
            >
              <Button size="small" danger loading={cancel.isPending}>
                Удалить
              </Button>
            </Popconfirm>
          </CardActions>
        )}
      </Head>
      <Meta>
        {formatOrderNumber(order.orderNumber)} · {order.cargoType} ·{" "}
        {formatPrice(order.priceRub)} · {orderStatusLabel[order.status]}
      </Meta>
      {inactive ? <Meta>Скрыта из заказов</Meta> : null}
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
      <Modal
        title="Редактирование перевозки"
        open={editing}
        footer={null}
        width={920}
        destroyOnHidden
        onCancel={() => setEditing(false)}
      >
        <CreateShipmentForm
          shipmentId={order.id}
          initialValues={shipmentToFormValues(order)}
          submitLabel="Сохранить"
          plain
          onDone={() => setEditing(false)}
        />
      </Modal>
    </Card>
  );
}

export function OwnedShipments({ focusOrderId }: { focusOrderId?: string | null }) {
  const queryClient = useQueryClient();
  const marked = useRef(new Set<string>());
  const query = useQuery({
    queryKey: ownedOrdersKey,
    queryFn: fetchOwnedOrders,
  });

  useEffect(() => {
    if (!focusOrderId || !query.data) {
      return;
    }
    document.getElementById(`shipment-${focusOrderId}`)?.scrollIntoView({
      block: "center",
    });
  }, [focusOrderId, query.data]);

  useEffect(() => {
    if (!focusOrderId || marked.current.has(focusOrderId)) {
      return;
    }
    marked.current.add(focusOrderId);
    void markOrderNoticesRead(focusOrderId)
      .then(() => queryClient.invalidateQueries({ queryKey: responseNoticesKey }))
      .catch(() => {
        marked.current.delete(focusOrderId);
      });
  }, [focusOrderId, queryClient]);

  if (query.isLoading) {
    return <Empty>Загружаем перевозки…</Empty>;
  }

  if (!query.data?.length) {
    return <Empty>Пока нет своих перевозок. Опубликуйте первую выше.</Empty>;
  }

  return (
    <List>
      {query.data.map((order) => (
        <ShipmentCard key={order.id} order={order} focused={order.id === focusOrderId} />
      ))}
    </List>
  );
}
