import { AuthScreen } from "@/components/auth/auth-screen";
import { Suspense } from "react";

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <AuthScreen initialMode="register" />
    </Suspense>
  );
}
