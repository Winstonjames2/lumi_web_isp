import { AuthScreen } from "@/components/auth/auth-screen";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <AuthScreen initialMode="login" />
    </Suspense>
  );
}
