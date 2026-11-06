import { Suspense } from "react";
import { AuthForm } from "@/features/auth/components/AuthForm";

export const instant = false;

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
