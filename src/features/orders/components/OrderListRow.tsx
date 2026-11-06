"use client";

import styled from "styled-components";
import type { Order } from "@/shared/types/order";
import {
  formatLoadingDate,
  formatOrderNumber,
  formatPrice,
  formatRouteExtra,
  formatWeightVolume,
} from "@/shared/utils/formatOrder";
import { RespondButton } from "./RespondButton";

const Row = styled.article`
  display: grid;
  grid-template-columns: minmax(200px, 1.2fr) minmax(180px, 1fr) minmax(
      160px,
      0.9fr
    ) minmax(140px, 0.7fr) auto;
  gap: 16px;
  align-items: center;
  padding: 16px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: ${({ theme }) => theme.shadow.card};

  @media (max-width: 1100px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const RouteBlock = styled.div``;

const RouteTitle = styled.div`
  font-size: 15px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.35;
`;

const RouteMeta = styled.div`
  margin-top: 4px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Muted = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.45;
`;

const Label = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
`;

const OrderNo = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const PriceBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  min-width: 140px;
`;

const Price = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.price};
  white-space: nowrap;
`;

const Vat = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.vat};
  white-space: nowrap;
`;

type Props = {
  order: Order;
};

export function OrderListRow({ order }: Props) {
  return (
    <Row>
      <RouteBlock>
        <RouteTitle>
          {order.from.label} — {order.to.label}
        </RouteTitle>
        <RouteMeta>{formatRouteExtra(order)}</RouteMeta>
      </RouteBlock>

      <Muted>
        <div>{order.cargoType}</div>
        <div>{formatWeightVolume(order)}</div>
      </Muted>

      <Muted>
        <div>
          <Label>Погрузка: </Label>
          {formatLoadingDate(order.loadingAt)}
        </div>
        <OrderNo>{formatOrderNumber(order.orderNumber)}</OrderNo>
      </Muted>

      <Muted>{order.bodyType}</Muted>

      <PriceBlock>
        <div>
          <Price>{formatPrice(order.priceRub)}</Price>
          <Vat>НДС 20% {formatPrice(order.vatRub)}</Vat>
        </div>
        <RespondButton
          orderId={order.id}
          orderNumber={order.orderNumber}
          variant="list"
        />
      </PriceBlock>
    </Row>
  );
}
