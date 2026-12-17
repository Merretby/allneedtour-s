import { dehydrate, hydrate, type Query, type QueryClient } from "@tanstack/react-query";

/**
 * Remembers the public shop data the home page needs (featured products,
 * the latest products, the Black Friday campaign) in localStorage, so a
 * refresh or a return visit shows them at once while fresh data loads in the
 * background. Nothing personal (cart, favorites, orders, account, admin) is
 * ever stored.
 */
const STORAGE_KEY = "shop-cache-v1";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_BYTES = 400_000;

function isPersistable(query: Query): boolean {
  if (query.state.status !== "success") return false;
  const [root, detail] = query.queryKey as [unknown, unknown];
  if (root === "products" && detail === "recommendations") return true;
  if (root === "campaign" && query.queryKey.length === 2) return true; // public campaign only
  if (root === "products" && typeof detail === "object" && detail !== null) {
    // The home page list only (no search/category pages, they can be large).
    const params = detail as Record<string, unknown>;
    return Object.keys(params).length === 1 && params.limit === 12;
  }
  return false;
}

export function restoreShopCache(queryClient: QueryClient): void {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as { savedAt: number; state: unknown };
    if (Date.now() - saved.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    // Restored data keeps its original timestamp, so it counts as stale and is
    // refreshed as soon as a page uses it.
    hydrate(queryClient, saved.state);
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function persistShopCache(queryClient: QueryClient): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const save = () => {
    try {
      const state = dehydrate(queryClient, { shouldDehydrateQuery: isPersistable });
      const payload = JSON.stringify({ savedAt: Date.now(), state });
      if (payload.length <= MAX_BYTES) window.localStorage.setItem(STORAGE_KEY, payload);
    } catch {
      // Storage full or disabled: the site works the same, just without the shortcut.
    }
  };

  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== "updated" || !isPersistable(event.query)) return;
    clearTimeout(timer);
    timer = setTimeout(save, 1000);
  });

  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}
