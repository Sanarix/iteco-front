import { Suspense } from "react";
import { OrdersPage } from "@/features/orders/components/OrdersPage";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <OrdersPage />
    </Suspense>
  );
}
