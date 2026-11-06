import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersPage } from "@/features/orders/components/OrdersPage";

export const instant = false;

export const metadata: Metadata = {
  title: "Заказы — Intensco",
};

export default function OrdersRoute() {
  return (
    <Suspense fallback={null}>
      <OrdersPage />
    </Suspense>
  );
}
