"use client";

import { Spin } from "antd";
import { Virtuoso } from "react-virtuoso";
import styled from "styled-components";
import { useEndReachedLoadMore } from "@/features/orders/hooks/useEndReachedLoadMore";
import type { Order } from "@/shared/types/order";
import { OrderListRow } from "./OrderListRow";
import { OrdersEmpty } from "./OrdersEmpty";

const ListWrap = styled.div`
  min-height: 420px;
`;

const RowWrap = styled.div`
  padding-bottom: 12px;
`;

const LoadingWrap = styled.div`
  display: flex;
  justify-content: center;
  padding: 48px 16px;
`;

type Props = {
  orders: Order[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  isLoading: boolean;
};

export function OrdersListView({
  orders,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  isLoading,
}: Props) {
  const onEndReached = useEndReachedLoadMore(
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  );

  if (isLoading) {
    return (
      <LoadingWrap>
        <Spin size="large" />
      </LoadingWrap>
    );
  }

  if (orders.length === 0) {
    return <OrdersEmpty />;
  }

  return (
    <ListWrap>
      <Virtuoso
        useWindowScroll
        data={orders}
        computeItemKey={(_index, order) => order.id}
        defaultItemHeight={132}
        increaseViewportBy={{ top: 200, bottom: 600 }}
        atBottomThreshold={800}
        endReached={onEndReached}
        itemContent={(_index, order) => (
          <RowWrap>
            <OrderListRow order={order} />
          </RowWrap>
        )}
      />
    </ListWrap>
  );
}
