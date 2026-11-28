import {
  BarChart3,
  Bot,
  Building2,
  Calculator,
  ClipboardCheck,
  Container,
  CreditCard,
  FileText,
  Gauge,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  PackageCheck,
  Route,
  ShieldCheck,
  Truck,
  Users,
  Warehouse,
  Store,
  type LucideIcon,
} from "lucide-react";

/**
 * Maps admin-configured icon_key strings to Lucide icons.
 * Keys are normalized to lowercase with hyphens/underscores removed.
 */
const ICON_ENTRIES: Array<{ keys: string[]; icon: LucideIcon }> = [
  {
    keys: ["truck"],
    icon: Truck,
  },
  {
    keys: ["warehouse"],
    icon: Warehouse,
  },
  { keys: ["route"], icon: Route },
  {
    keys: ["map"],
    icon: MapPin,
  },
  {
    keys: ["store"],
    icon: Store,
  },
  {
    keys: ["dashboard"],
    icon: LayoutDashboard,
  },
  {
    keys: ["chart"],
    icon: BarChart3,
  },
  {
    keys: ["package"],
    icon: PackageCheck,
  },
  {
    keys: ["shield"],
    icon: ShieldCheck,
  },
  {
    keys: ["users"],
    icon: Users,
  },
  {
    keys: ["building"],
    icon: Building2,
  },
  {
    keys: ["file"],
    icon: FileText,
  },
  { keys: ["clipboard"], icon: ClipboardCheck },
  {
    keys: ["container"],
    icon: Container,
  },
  { keys: ["bot"], icon: Bot },
  {
    keys: ["finance"],
    icon: Calculator,
  },
  { keys: ["credit"], icon: CreditCard },
  { keys: ["gauge"], icon: Gauge },
  { keys: ["globe"], icon: MapIcon },
];

const ICON_MAP = new Map<string, LucideIcon>();

function registerIconKeys(keys: string[], icon: LucideIcon) {
  for (const key of keys) {
    ICON_MAP.set(
      key
        .trim()
        .toLowerCase()
        .replace(/[_\s]+/g, "-")
        .replace(/-icon$/, "")
        .replace(/-+/g, "-"),
      icon,
    );
  }
}

for (const entry of ICON_ENTRIES) {
  registerIconKeys(entry.keys, entry.icon);
}

export function normalizeIconKey(key?: string | null): string {
  return (key ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-")
    .replace(/-icon$/, "")
    .replace(/-+/g, "-");
}

export function resolveIcon(
  key?: string | null,
  fallback: LucideIcon = LayoutDashboard,
): LucideIcon {
  const normalized = normalizeIconKey(key);
  if (!normalized) return fallback;
  return ICON_MAP.get(normalized) ?? fallback;
}

export function resolveIcons(
  keys: Array<string | undefined | null>,
  fallback: LucideIcon = LayoutDashboard,
): LucideIcon[] {
  return keys.map((key) => resolveIcon(key, fallback));
}

export const DEFAULT_PRODUCT_ICON = LayoutDashboard;

export const ICON_KEY_OPTIONS = ICON_ENTRIES.flatMap((entry) =>
  entry.keys.map((key) => ({
    value: key,
    label: key
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase()),
  })),
);
