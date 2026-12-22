import { apiFetch } from "./client";
import type {
  AuthResponse,
  BlackFridayAdmin,
  BlackFridayPublic,
  Campaign,
  CartItem,
  Favorite,
  Order,
  OrderStatus,
  Paginated,
  Product,
  ProductInput,
  User,
} from "./types";

interface ProductListParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc";
  pricing?: "base";
  /** Also return the min/max price (costs extra work: only for pages with a price filter). */
  withPriceRange?: boolean;
  /** Comma-separated words: the product name contains at least one. */
  nameHas?: string;
  /** Brand slug ("cerave"): only that brand's products. */
  brand?: string;
}

interface OrderListParams {
  page?: number;
  limit?: number;
}

function toQueryString(params: object): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const authApi = {
  login: (input: { email: string; password: string }) =>
    apiFetch<AuthResponse>("/auth/login", { method: "POST", body: input, auth: false }),

  register: (input: { email: string; password: string; name: string; phone: string }) =>
    apiFetch<AuthResponse>("/auth/register", { method: "POST", body: input, auth: false }),

  me: () => apiFetch<User>("/auth/me"),

  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    apiFetch<{ changed: boolean }>("/auth/change-password", { method: "POST", body: input }),
};

/** The admin-managed product lists of the home page. */
export type HomeList = "recommended" | "bestsellers" | "deals";

export const productsApi = {
  list: (params: ProductListParams = {}, options: { auth?: boolean } = {}) =>
    apiFetch<Paginated<Product>>(`/products${toQueryString(params)}`, {
      auth: options.auth ?? false,
    }),

  /** Accepts a product id or slug. */
  get: (idOrSlug: string) =>
    apiFetch<Product>(`/products/${encodeURIComponent(idOrSlug)}`, { auth: false }),

  /** For each group of categories, whether it has at least one product. */
  categoryAvailability: (groups: Record<string, string[]>) =>
    apiFetch<Record<string, boolean>>("/products/category-availability", {
      method: "POST",
      body: { groups },
      auth: false,
    }),

  recommendations: (list: HomeList = "recommended") =>
    apiFetch<Product[]>(`/products/recommendations?list=${list}`, { auth: false }),

  setRecommendations: (productIds: string[], list: HomeList = "recommended") =>
    apiFetch<Product[]>(`/products/recommendations?list=${list}`, {
      method: "PUT",
      body: { productIds },
    }),

  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiFetch<{ url: string }>("/products/upload", {
      method: "POST",
      body: formData,
    });
  },

  create: (input: ProductInput) =>
    apiFetch<Product>("/products", { method: "POST", body: input }),

  update: (id: string, input: Partial<ProductInput>) =>
    apiFetch<Product>(`/products/${id}`, { method: "PATCH", body: input }),

  remove: (id: string) => apiFetch<void>(`/products/${id}`, { method: "DELETE" }),
};

export const campaignsApi = {
  blackFriday: () =>
    apiFetch<BlackFridayPublic>("/campaigns/black-friday", { auth: false }),

  blackFridayAdmin: () =>
    apiFetch<BlackFridayAdmin>("/campaigns/black-friday/admin"),

  updateBlackFriday: (input: {
    is_active?: boolean;
    starts_at?: string | null;
    ends_at?: string | null;
  }) =>
    apiFetch<Campaign>("/campaigns/black-friday", { method: "PATCH", body: input }),

  setBlackFridayProduct: (productId: string, promoPrice: number) =>
    apiFetch<{ product_id: string; promo_price: number }>(
      `/campaigns/black-friday/products/${productId}`,
      { method: "PUT", body: { promo_price: promoPrice } }
    ),

  removeBlackFridayProduct: (productId: string) =>
    apiFetch<void>(`/campaigns/black-friday/products/${productId}`, {
      method: "DELETE",
    }),
};

export const notificationsApi = {
  publicKey: () =>
    apiFetch<{ publicKey: string | null }>("/notifications/public-key", {
      auth: false,
    }),

  subscribe: (subscription: PushSubscriptionJSON) =>
    apiFetch<{ subscribed: boolean }>("/notifications/subscribe", {
      method: "POST",
      body: subscription,
    }),

  unsubscribe: (endpoint: string) =>
    apiFetch<void>("/notifications/subscribe", {
      method: "DELETE",
      body: { endpoint },
    }),

  test: () =>
    apiFetch<{ sent: number; failed: number }>("/notifications/test", {
      method: "POST",
    }),
};

export const cartApi = {
  get: () => apiFetch<CartItem[]>("/cart"),

  add: (productId: string, quantity: number) =>
    apiFetch<CartItem[]>("/cart", { method: "POST", body: { productId, quantity } }),

  update: (itemId: string, quantity: number) =>
    apiFetch<CartItem[]>(`/cart/${itemId}`, { method: "PATCH", body: { quantity } }),

  remove: (itemId: string) => apiFetch<void>(`/cart/${itemId}`, { method: "DELETE" }),

  clear: () => apiFetch<void>("/cart", { method: "DELETE" }),
};

export const favoritesApi = {
  list: () => apiFetch<Favorite[]>("/favorites"),

  toggle: (productId: string) =>
    apiFetch<{ added: boolean }>("/favorites/toggle", { method: "POST", body: { productId } }),

};

export const ordersApi = {
  list: (params: OrderListParams = {}) =>
    apiFetch<Paginated<Order>>(`/orders${toQueryString(params)}`),

  listAll: (params: OrderListParams = {}) =>
    apiFetch<Paginated<Order>>(`/orders/admin${toQueryString(params)}`),

  /** Admin: every order of one customer, newest first. */
  customerHistory: (userId: string) =>
    apiFetch<Order[]>(`/orders/admin/users/${encodeURIComponent(userId)}`),


  create: () => apiFetch<Order>("/orders", { method: "POST", body: {} }),

  updateStatus: (id: string, status: OrderStatus) =>
    apiFetch<Order>(`/orders/${id}/status`, { method: "PATCH", body: { status } }),
};

export const usersApi = {
  list: (params: { page?: number; limit?: number } = {}) =>
    apiFetch<Paginated<User>>(`/users${toQueryString(params)}`),

  update: (id: string, data: { name?: string; email?: string }) =>
    apiFetch<User>(`/users/${id}`, { method: "PATCH", body: data }),

  remove: (id: string) => apiFetch<void>(`/users/${id}`, { method: "DELETE" }),
};

/* ---------------------------------- reviews ---------------------------------- */

export interface PublicReview {
  id: string;
  rating: number;
  comment: string;
  author: string;
  created_at: string;
}

export interface MyReview {
  id: string;
  rating: number;
  comment: string;
  approved: boolean;
  updated_at: string;
}

export interface AdminReview extends PublicReview {
  approved: boolean;
  updated_at: string;
  user_name: string | null;
  user_email: string | null;
}

export const reviewsApi = {
  list: () => apiFetch<PublicReview[]>("/reviews", { auth: false }),
  mine: () => apiFetch<MyReview | null>("/reviews/mine"),
  save: (input: { rating: number; comment: string }) =>
    apiFetch<MyReview>("/reviews/mine", { method: "PUT", body: input }),
  removeMine: () => apiFetch<void>("/reviews/mine", { method: "DELETE" }),
  adminList: () => apiFetch<AdminReview[]>("/reviews/admin"),
  moderate: (id: string, approved: boolean) =>
    apiFetch<{ id: string; approved: boolean }>(`/reviews/${id}`, {
      method: "PATCH",
      body: { approved },
    }),
  remove: (id: string) => apiFetch<void>(`/reviews/${id}`, { method: "DELETE" }),
};

/* ----------------------------------- brands ---------------------------------- */

export interface Brand {
  id: string;
  slug: string;
  name: string;
  /** Products shoppers can see. */
  products: number;
  cover: string | null;
  /** Hidden brands are only in the admin's list. */
  visible: boolean;
}

export type BrandSuggestion = Pick<Brand, "slug" | "name" | "products">;

export const brandsApi = {
  list: () => apiFetch<Brand[]>("/brands", { auth: false }),
  adminList: () => apiFetch<Brand[]>("/brands/admin"),
  suggestions: (q: string) =>
    apiFetch<BrandSuggestion[]>(`/brands/admin/suggestions${toQueryString({ q })}`),
  add: (name: string) =>
    apiFetch<Pick<Brand, "id" | "slug" | "name">>("/brands", { method: "POST", body: { name } }),
  update: (id: string, input: { name?: string; visible?: boolean }) =>
    apiFetch<Pick<Brand, "id" | "slug" | "name" | "visible">>(`/brands/${id}`, {
      method: "PATCH",
      body: input,
    }),
  remove: (id: string) => apiFetch<void>(`/brands/${id}`, { method: "DELETE" }),
};
