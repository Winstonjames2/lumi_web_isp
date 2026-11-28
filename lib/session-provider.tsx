"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { fetchAuthSession } from "@/lib/auth-client";
import { LUMI_AUTH_CHANGED_EVENT } from "@/lib/customer-session";

function toShortDisplayName(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 12);
  const first = words[0];
  const secondInitial = words[1]?.charAt(0).toUpperCase() ?? "";
  return `${first} ${secondInitial}.`;
}

export type SessionData = {
  accountShortName: string | null;
  userRole: string | null;
  isLoggedIn: boolean;
};

const SessionContext = createContext<SessionData>({
  accountShortName: null,
  userRole: null,
  isLoggedIn: false,
});

export function useSession(): SessionData {
  return useContext(SessionContext);
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [accountShortName, setAccountShortName] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCustomerSession() {
      try {
        const sessionData = await fetchAuthSession();
        if (!active) return;
        if (!sessionData.authenticated) {
          setAccountShortName(null);
          setUserRole(null);
          return;
        }
        setUserRole(sessionData.role || null);
        setAccountShortName(
          toShortDisplayName(sessionData.displayName || "Account") || null,
        );
      } catch {
        if (active) {
          setAccountShortName(null);
          setUserRole(null);
        }
      }
    }

    void loadCustomerSession();
    window.addEventListener(LUMI_AUTH_CHANGED_EVENT, loadCustomerSession);
    return () => {
      active = false;
      window.removeEventListener(LUMI_AUTH_CHANGED_EVENT, loadCustomerSession);
    };
  }, []);

  const value: SessionData = {
    accountShortName,
    userRole,
    isLoggedIn: Boolean(accountShortName),
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}
