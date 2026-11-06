import { Suspense } from "react";
import { AccountPage } from "@/features/auth/components/AccountPage";

export const instant = false;

export default function AccountRoute() {
  return (
    <Suspense fallback={null}>
      <AccountPage />
    </Suspense>
  );
}
