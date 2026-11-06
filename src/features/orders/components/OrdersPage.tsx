"use client";

import { Button, Modal } from "antd";
import { useState } from "react";
import styled from "styled-components";
import { CreateShipmentForm } from "@/features/account/components/CreateShipmentForm";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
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
  top: var(--site-header-height);
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: -24px -20px 0;
  padding: 24px 20px 20px;
  background: ${({ theme }) => theme.colors.pageBg};
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const Content = styled.div`
  padding-top: 4px;
`;

export function OrdersPage() {
  const { data: user } = useCurrentUser();
  const [createOpen, setCreateOpen] = useState(false);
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
        <TitleRow>
          <Title>Заказы на перевозку</Title>
          {user?.role === "shipper" ? (
            <Button type="primary" onClick={() => setCreateOpen(true)}>
              Добавить перевозку
            </Button>
          ) : null}
        </TitleRow>
        <OrderFiltersForm />
        <OrdersToolbar total={total} />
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
      <Modal
        title="Новая перевозка"
        open={createOpen}
        footer={null}
        width={920}
        destroyOnHidden
        onCancel={() => setCreateOpen(false)}
      >
        <CreateShipmentForm plain onDone={() => setCreateOpen(false)} />
      </Modal>
    </Page>
  );
}
