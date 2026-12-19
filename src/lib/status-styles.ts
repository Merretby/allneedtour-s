/**
 * Brand colours for status badges, in one place. Every class maps to a
 * token from index.css (no raw palette colours), so a status looks the
 * same in the shop, the orders page and the admin.
 */
export const TONE = {
  info: "bg-accent text-accent-foreground",
  progress: "bg-link text-primary-foreground",
  warning: "bg-highlight/15 text-brand-gold-text",
  highlight: "bg-highlight text-highlight-foreground",
  success: "bg-wellness text-wellness-foreground",
  danger: "bg-destructive text-destructive-foreground",
  neutral: "bg-muted text-muted-foreground",
} as const;

export type Tone = keyof typeof TONE;

const ORDER_STATUS_TONE: Record<string, Tone> = {
  pending: "info",
  confirmed: "progress",
  shipped: "highlight",
  on_livraison: "highlight",
  delivered: "success",
  cancelled: "danger",
};

/** Badge classes for an order status (unknown statuses fall back to neutral). */
export function orderStatusClass(status: string): string {
  return TONE[ORDER_STATUS_TONE[status] ?? "neutral"];
}
