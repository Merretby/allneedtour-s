import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  campaignsApi,
  brandsApi,
  reviewsApi,
  cartApi,
  favoritesApi,
  ordersApi,
  productsApi,
  usersApi,
  type HomeList,
} from "@/lib/api/endpoints";
import type { OrderStatus, Product, ProductInput, User } from "@/lib/api/types";
import { useAuth } from "@/context/AuthContext";

interface ProductListParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc";
  withPriceRange?: boolean;
  /** Comma-separated words: the product name contains at least one. */
  nameHas?: string;
  /** Brand slug ("cerave"): only that brand's products. */
  brand?: string;
}

export const queryKeys = {
  products: (params: ProductListParams) => ["products", params] as const,
  product: (id: string) => ["product", id] as const,
  cart: ["cart"] as const,
  favorites: ["favorites"] as const,
  orders: ["orders"] as const,
  blackFriday: ["campaign", "black_friday"] as const,
  blackFridayAdmin: ["campaign", "black_friday", "admin"] as const,
};

/* ---------------------------------- products --------------------------------- */

export function useProducts(
  params: ProductListParams = {},
  options: {
    enabled?: boolean;
    /** While a new page or price filter loads, keep showing the current
     *  results (same category and search only) instead of an empty loader. */
    keepPrevious?: boolean;
  } = {}
) {
  return useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () => productsApi.list(params),
    enabled: options.enabled ?? true,
    placeholderData: (previous, previousQuery) => {
      if (!options.keepPrevious || !previous) return undefined;
      const before = previousQuery?.queryKey[1] as ProductListParams | undefined;
      return before?.category === params.category && before?.search === params.search
        ? previous
        : undefined;
    },
  });
}

/**
 * Put a product we already have (from a list) in the cache before opening its
 * page, so the page shows instantly and refreshes in the background.
 */
export function useSeedProduct() {
  const queryClient = useQueryClient();
  return (product: Product) => {
    const key = queryKeys.product(product.slug || product.id);
    if (!queryClient.getQueryData(key)) {
      queryClient.setQueryData(key, product, { updatedAt: 0 });
    }
  };
}

export function useProduct(id?: string) {
  return useQuery({
    queryKey: queryKeys.product(id ?? ""),
    queryFn: () => productsApi.get(id as string),
    enabled: Boolean(id),
  });
}

/** Products the admin chose for the home page, in order. */
export function useRecommendations(list: HomeList = "recommended") {
  return useQuery({
    queryKey: ["products", "recommendations", list],
    queryFn: () => productsApi.recommendations(list),
  });
}

export function useSetRecommendations(list: HomeList = "recommended") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productIds: string[]) => productsApi.setRecommendations(productIds, list),
    onSuccess: (products) => {
      queryClient.setQueryData(["products", "recommendations", list], products);
    },
  });
}

/* ------------------------------------ cart ----------------------------------- */

export function useCart() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.get,
    enabled: isAuthenticated,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.add(productId, quantity),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.cart, data);
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartApi.update(itemId, quantity),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.cart, data);
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => cartApi.remove(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
  });
}

/* --------------------------------- favorites --------------------------------- */

export function useFavorites() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.favorites,
    queryFn: favoritesApi.list,
    enabled: isAuthenticated,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => favoritesApi.toggle(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favorites });
    },
  });
}

/* ----------------------------------- orders ---------------------------------- */

export function useOrders() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.orders,
    queryFn: () => ordersApi.list({ limit: 50 }),
    enabled: isAuthenticated,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
  });
}

/* ------------------------------------ users ---------------------------------- */

export function useUpdateProfile() {
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name?: string; email?: string; phone?: string }) => {
      if (!user) throw new Error("Not authenticated");
      return usersApi.update(user.id, data);
    },
    onSuccess: (updated: User) => {
      updateUser(updated);
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
    },
  });
}

/* ----------------------------------- admin ----------------------------------- */

export function useAllOrders() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["admin", "orders"],
    queryFn: () => ordersApi.listAll({ limit: 100 }),
    enabled: user?.role === "admin",
  });
}

export function useCustomerHistory(userId: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["admin", "orders", "customer", userId],
    queryFn: () => ordersApi.customerHistory(userId as string),
    enabled: user?.role === "admin" && !!userId,
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ordersApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
    },
  });
}

export function useAdminProducts(page = 1, search = "", options: { enabled?: boolean } = {}) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["admin", "products", page, search],
    // Base pricing: admins must always see the normal price, never the
    // Black Friday price that customers see while a campaign runs.
    queryFn: () =>
      productsApi.list(
        { page, limit: 50, pricing: "base", search: search || undefined },
        { auth: true }
      ),
    enabled: user?.role === "admin" && (options.enabled ?? true),
    placeholderData: (previous) => previous,
  });
}

/* ------------------------------- campaigns ------------------------------- */

export function useBlackFriday() {
  return useQuery({
    queryKey: queryKeys.blackFriday,
    queryFn: campaignsApi.blackFriday,
    retry: false,
  });
}

export function useBlackFridayAdmin() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.blackFridayAdmin,
    queryFn: campaignsApi.blackFridayAdmin,
    enabled: user?.role === "admin",
  });
}

function invalidateBlackFriday(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.blackFriday });
  queryClient.invalidateQueries({ queryKey: queryKeys.blackFridayAdmin });
  queryClient.invalidateQueries({ queryKey: ["products"] });
  queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
  queryClient.invalidateQueries({ queryKey: queryKeys.cart });
}

export function useUpdateBlackFriday() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      is_active?: boolean;
      starts_at?: string | null;
      ends_at?: string | null;
    }) => campaignsApi.updateBlackFriday(input),
    onSuccess: () => invalidateBlackFriday(queryClient),
  });
}

export function useSetBlackFridayProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, promoPrice }: { productId: string; promoPrice: number }) =>
      campaignsApi.setBlackFridayProduct(productId, promoPrice),
    onSuccess: () => invalidateBlackFriday(queryClient),
  });
}

export function useRemoveBlackFridayProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => campaignsApi.removeBlackFridayProduct(productId),
    onSuccess: () => invalidateBlackFriday(queryClient),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) => productsApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ProductInput> }) =>
      productsApi.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}

export function useAdminUsers() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => usersApi.list({ limit: 100 }),
    enabled: user?.role === "admin",
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}

/* ---------------------------------- reviews ---------------------------------- */

export function useReviews() {
  return useQuery({ queryKey: ["reviews"], queryFn: reviewsApi.list, staleTime: 60_000 });
}

export function useMyReview() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: reviewsApi.mine,
    enabled: isAuthenticated,
  });
}

export function useSaveReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reviewsApi.save,
    onSuccess: (review) => {
      queryClient.setQueryData(["reviews", "mine"], review);
      // An edited review is hidden again until the admin approves it.
      queryClient.invalidateQueries({ queryKey: ["reviews"], exact: true });
    },
  });
}

export function useAdminReviews(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ["reviews", "admin"],
    queryFn: reviewsApi.adminList,
    enabled: options.enabled ?? true,
  });
}

export function useModerateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      reviewsApi.moderate(id, approved),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews"] }),
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reviewsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews"] }),
  });
}

/* ----------------------------------- brands ---------------------------------- */

export function useBrands() {
  return useQuery({ queryKey: ["brands"], queryFn: brandsApi.list, staleTime: 60_000 });
}

export function useAdminBrands() {
  return useQuery({ queryKey: ["brands", "admin"], queryFn: brandsApi.adminList });
}

/** Brands found on products, to pick from in the admin. */
export function useBrandSuggestions(search: string) {
  return useQuery({
    queryKey: ["brands", "suggestions", search],
    queryFn: () => brandsApi.suggestions(search),
    placeholderData: (previous) => previous,
  });
}

export function useAddBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => brandsApi.add(name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["brands"] }),
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string; name?: string; visible?: boolean }) =>
      brandsApi.update(id, input),
    onSuccess: (_brand, { name }) => {
      if (name !== undefined) {
        // Renaming also changes the brand written on its products.
        for (const key of ["products", "product"]) {
          queryClient.invalidateQueries({ queryKey: [key] });
        }
        queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      }
      return queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["brands"] }),
  });
}
