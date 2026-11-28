"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { fetchAuthSession } from "@/lib/auth-client";
import { buildLoginReturnPath } from "@/lib/product-checkout";

type AuthState = "checking" | "authenticated";

/**
 * Checkout access is decided from the BFF session rather than the edge
 * request. This avoids sending a just-authenticated customer back to login
 * while the browser is applying the login response cookies.
 */
export function CheckoutAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authState, setAuthState] = useState<AuthState>("checking");

  useEffect(() => {
    let active = true;

    async function confirmSession() {
      let authenticated = false;
      try {
        authenticated = (await fetchAuthSession()).authenticated;
      } catch {
        // A failed session check must not reveal checkout until it can be
        // confirmed by the BFF on the next login attempt.
      }
      if (!active) return;

      if (authenticated) {
        setAuthState("authenticated");
        return;
      }

      const returnPath = `/checkout${window.location.search}`;
      router.replace(buildLoginReturnPath(returnPath) as any);
    }

    void confirmSession();
    return () => {
      active = false;
    };
  }, [router]);

  if (authState !== "authenticated") {
    return (
      <main className="flex min-h-[calc(100vh-14rem)] items-center justify-center bg-[#f3f6fa]">
        <Loader2 className="h-5 w-5 animate-spin text-lumi-red" aria-label="Loading checkout" />
      </main>
    );
  }

  return children;
}
