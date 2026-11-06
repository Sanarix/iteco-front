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

const Card = styled.article`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 320px;
  padding: 18px 20px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.card};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  color: ${({ theme }) => theme.colors.text};
`;

const OrderNo = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
`;

const Line = styled.p`
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 16px;
`;

const Price = styled.div`
  font-size: 22px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.price};
`;

const Vat = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.vat};
`;

type Props = {
  order: Order;
};

export function OrderCard({ order }: Props) {
  return (
    <Card>
      <Header>
        <Title>{order.from.city}</Title>
        <OrderNo>{formatOrderNumber(order.orderNumber)}</OrderNo>
      </Header>
      <Line>{order.from.region}</Line>
      <Line>
        <strong>Куда:</strong> {order.to.label} · {formatRouteExtra(order)}
      </Line>
      <Line>
        {order.cargoType} · {formatWeightVolume(order)}
      </Line>
      <Line>
        <strong>Погрузка:</strong> {formatLoadingDate(order.loadingAt)}
      </Line>
      <Line>{order.bodyType}</Line>
      <Footer>
        <div>
          <Price>{formatPrice(order.priceRub)}</Price>
          <Vat>НДС 20% {formatPrice(order.vatRub)}</Vat>
        </div>
        <RespondButton
          orderId={order.id}
          orderNumber={order.orderNumber}
          variant="card"
        />
      </Footer>
    </Card>
  );
}
