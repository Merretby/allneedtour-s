import { useSyncExternalStore } from "react";
import type { Product } from "@/lib/api/types";

/**
 * Products the visitor opened recently, newest first, kept in this browser
 * only. Cleared on sign-out so the next person on the device starts fresh.
 */
const STORAGE_KEY = "recently-viewed-products";
const MAX_ITEMS = 24;

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: Product[] | null = null;

function read(): Product[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as Product[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: Product[]): void {
  cache = items;
  try {
    if (items.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage full or disabled: the history simply isn't kept.
  }
  listeners.forEach((listener) => listener());
}

export function addRecentlyViewed(product: Product): void {
  const rest = read().filter((item) => item.id !== product.id);
  write([product, ...rest].slice(0, MAX_ITEMS));
}

export function removeRecentlyViewed(productId: string): void {
  write(read().filter((item) => item.id !== productId));
}

export function clearRecentlyViewed(): void {
  write([]);
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useRecentlyViewed(): Product[] {
  return useSyncExternalStore(subscribe, read, () => []);
}
