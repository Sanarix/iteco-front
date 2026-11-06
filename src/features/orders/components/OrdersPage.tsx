"use client";

import styled from "styled-components";
import { useAppSelector } from "@/store/hooks";
import { useOrdersInfiniteQuery } from "@/features/orders/hooks/useOrdersInfiniteQuery";
import { OrderFiltersForm } from "./OrderFiltersForm";
import { OrdersGridView } from "./OrdersGridView";
import { OrdersListView } from "./OrdersListView";
import { OrdersToolbar } from "./OrdersToolbar";

const Page = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 20px 48px;
  box-sizing: border-box;
`;

const StickyHeader = styled.header`
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: -24px -20px 0;
  padding: 24px 20px 20px;
  background: ${({ theme }) => theme.colors.pageBg};
`;

const Content = styled.div`
  padding-top: 4px;
`;

export function OrdersPage() {
  const appliedFilters = useAppSelector(
    (state) => state.ordersUi.appliedFilters,
  );
  const viewMode = useAppSelector((state) => state.ordersUi.viewMode);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
  } = useOrdersInfiniteQuery(appliedFilters);

  const orders = data?.pages.flatMap((page) => page.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  return (
    <Page>
      <StickyHeader>
        <OrdersToolbar total={total} />
        <OrderFiltersForm />
      </StickyHeader>
      <Content>
        {isError ? (
          <div>Не удалось загрузить заказы. Попробуйте обновить страницу.</div>
        ) : viewMode === "list" ? (
          <OrdersListView
            orders={orders}
            hasNextPage={!!hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            fetchNextPage={fetchNextPage}
            isLoading={isLoading}
          />
        ) : (
          <OrdersGridView
            orders={orders}
            hasNextPage={!!hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            fetchNextPage={fetchNextPage}
            isLoading={isLoading}
          />
        )}
      </Content>
    </Page>
  );
}
