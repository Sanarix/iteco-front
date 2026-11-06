"use client";

import { AppstoreOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { Segmented } from "antd";
import styled from "styled-components";
import { AccountMenu } from "@/features/auth/components/AccountMenu";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setViewMode,
  type ViewMode,
} from "@/features/orders/store/ordersUiSlice";

const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const Meta = styled.span`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

export function OrdersToolbar({ total }: { total: number }) {
  const dispatch = useAppDispatch();
  const viewMode = useAppSelector((state) => state.ordersUi.viewMode);

  return (
    <Bar>
      <div>
        <Title>Заказы на перевозку</Title>
        <Meta>
          {total > 0
            ? `Найдено ${total.toLocaleString("ru-RU")} заказов`
            : "Нет заказов по выбранным фильтрам"}
        </Meta>
      </div>
      <Actions>
        <AccountMenu />
        <Segmented<ViewMode>
          value={viewMode}
          onChange={(value) => dispatch(setViewMode(value))}
          options={[
            {
              label: "Список",
              value: "list",
              icon: <UnorderedListOutlined />,
            },
            {
              label: "Карточки",
              value: "grid",
              icon: <AppstoreOutlined />,
            },
          ]}
        />
      </Actions>
    </Bar>
  );
}
