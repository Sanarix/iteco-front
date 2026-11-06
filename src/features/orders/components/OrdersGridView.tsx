"use client";

import { Spin } from "antd";
import { memo, useMemo } from "react";
import { Virtuoso } from "react-virtuoso";
import styled from "styled-components";
import { useEndReachedLoadMore } from "@/features/orders/hooks/useEndReachedLoadMore";
import { chunkOrders } from "@/features/orders/utils/chunkOrders";
import type { Order } from "@/shared/types/order";
import { OrderCard } from "./OrderCard";
import { OrdersEmpty } from "./OrdersEmpty";

const GridWrap = styled.div`
  min-height: 420px;
`;

const GridRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  padding-bottom: 16px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const LoadingWrap = styled.div`
  display: flex;
  justify-content: center;
  padding: 48px 16px;
`;

const GridRowContent = memo(function GridRowContent({ row }: { row: Order[] }) {
  return (
    <GridRow>
      {row.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </GridRow>
  );
});

type Props = {
  orders: Order[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  isLoading: boolean;
};

export function OrdersGridView({
  orders,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  isLoading,
}: Props) {
  const rows = useMemo(() => chunkOrders(orders, 2), [orders]);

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
    <GridWrap>
      <Virtuoso
        useWindowScroll
        data={rows}
        computeItemKey={(_index, row) => row[0]?.id ?? _index}
        defaultItemHeight={340}
        increaseViewportBy={{ top: 200, bottom: 600 }}
        atBottomThreshold={800}
        endReached={onEndReached}
        itemContent={(_index, row) => <GridRowContent row={row} />}
      />
    </GridWrap>
  );
}
