import { Suspense } from "react";
import { AuthForm } from "@/features/auth/components/AuthForm";

export const instant = false;

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm mode="register" />
    </Suspense>
  );
}
