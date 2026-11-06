import type { Order } from "@/shared/types/order";

export function chunkOrders(orders: Order[], columnCount = 2): Order[][] {
  const rows: Order[][] = [];
  for (let i = 0; i < orders.length; i += columnCount) {
    rows.push(orders.slice(i, i + columnCount));
  }
  return rows;
}
