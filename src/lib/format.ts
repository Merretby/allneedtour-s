import { API_BASE_URL } from "@/lib/api/client";

export function toNumber(value: number | string | null | undefined): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function formatPrice(value: number | string | null | undefined): string {
  const amount = toNumber(value);
  const formatted = amount.toLocaleString("fr-FR", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} Dhs`;
}

export function discountPercent(
  price: number | string | null | undefined,
  compareAt: number | string | null | undefined
): number | null {
  const current = toNumber(price);
  const original = toNumber(compareAt);
  if (current <= 0 || original <= current) return null;
  return Math.round(((original - current) / original) * 100);
}

/**
 * Address of a product photo. Photos served by our API come back as WebP,
 * resized to `width` pixels (200, 400, 800 or 1200).
 */
export function resolveImageUrl(url?: string | null, width = 800): string {
  if (!url) return "/placeholder.svg";
  if (/^https?:\/\//.test(url)) {
    try {
      const parsed = new URL(url);
      const storageMarker = "/storage/v1/object/public/product-images/";
      const storageIndex = parsed.pathname.indexOf(storageMarker);
      if (storageIndex !== -1) {
        const path = parsed.pathname.slice(
          storageIndex + storageMarker.length
        );
        return `${API_BASE_URL}/products/stored-image?path=${encodeURIComponent(
          path
        )}&w=${width}`;
      }
      if (
        parsed.protocol === "https:" &&
        ["universparadiscount.ma", "www.universparadiscount.ma"].includes(
          parsed.hostname
        )
      ) {
        return `${API_BASE_URL}/products/image?url=${encodeURIComponent(url)}&w=${width}`;
      }
    } catch {
      return "/placeholder.svg";
    }
  }
  if (/^(https?:\/\/|blob:|data:)/.test(url)) return url;
  const local = url.startsWith("/") ? url : `/${url}`;
  // The site's own product photos also exist as lighter WebP files.
  return /^\/products\/[\w-]+\.(jpe?g|png)$/i.test(local)
    ? local.replace(/\.(jpe?g|png)$/i, ".webp")
    : local;
}

export const FREE_SHIPPING_THRESHOLD = 60;
export const SHIPPING_FEE = 30;

export function computeShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "En cours de livraison",
  on_livraison: "En cours de livraison",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export function orderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status] ?? status;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** Link to a product page, using its readable slug when it has one. */
export function productPath(product: { id: string; slug?: string | null }): string {
  return `/product/${product.slug || product.id}`;
}

/** Moroccan numbers are stored like "06…"; WhatsApp needs the international form. */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return `212${digits.slice(1)}`;
  return digits;
}

/** Lowercase, without accents: "Avène" and "AVENE" compare equal. */
export function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/** Same key as the server's brand slug: "L'Oréal Paris" -> "l-oreal-paris". */
export function brandKey(name: string): string {
  return normalizeText(name.replace(/œ/gi, "oe").replace(/æ/gi, "ae"))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Imported names contain HTML codes: "L&#039;OREAL" -> "L'OREAL". */
export function decodeEntities(value: string): string {
  return value.replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
}
