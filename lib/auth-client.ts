import { dedupedFetch } from "@/lib/http/deduped-fetch";

export type AuthSession = {
  authenticated: boolean;
  role?: string;
  displayName?: string;
};

export async function fetchAuthSession(): Promise<AuthSession> {
  const response = await dedupedFetch("/api/auth/session", {
    credentials: "include",
    cache: "no-store",
  });
  const data = (await response
    .json()
    .catch(() => ({}))) as Partial<AuthSession>;
  return {
    authenticated: Boolean(data.authenticated),
    role: data.role,
    displayName: data.displayName,
  };
}

export async function logoutSession(): Promise<void> {
  await dedupedFetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
    skipDedupe: true,
  });
}

