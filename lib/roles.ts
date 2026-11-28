export type LumiRole = "admin" | "customer" | "guest";

/** Maps API / profile role strings to a fixed set for routing and BFF checks. */
export function normalizeRole(input: string | null | undefined): LumiRole {
  if (input == null || String(input).trim() === "") return "guest";
  const s = String(input).trim().toLowerCase();
  if (s === "admin" || s === "administrator" || s === "superuser")
    return "admin";
  if (s === "customer" || s === "client" || s === "user") return "customer";
  if (s === "guest") return "guest";
  return "guest";
}

export function canUseCustomerApis(role: LumiRole): boolean {
  return role === "customer";
}

export function canUseAdminApis(role: LumiRole): boolean {
  return role === "admin";
}
