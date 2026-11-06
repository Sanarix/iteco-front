"use client";

import { Empty } from "antd";
import { WatchButton } from "@/features/alerts/components/WatchButton";

export function OrdersEmpty() {
  return (
    <Empty description="Заказы не найдены">
      <WatchButton placement="empty" />
    </Empty>
  );
}
