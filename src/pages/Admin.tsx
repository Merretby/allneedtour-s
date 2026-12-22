import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Boxes,
  Check,
  Image as ImageIcon,
  Package,
  Pencil,
  ShoppingCart,
  Trash2,
  Users,
  X,
  Plus,
  Search,
  History,
} from "lucide-react";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BlackFridayPanel from "@/components/admin/BlackFridayPanel";
import BrandPicker from "@/components/admin/BrandPicker";
import BrandsPanel from "@/components/admin/BrandsPanel";
import RecommendationsPanel from "@/components/admin/RecommendationsPanel";
import ReviewsPanel from "@/components/admin/ReviewsPanel";
import ClientHistorySheet from "@/components/admin/ClientHistorySheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import {
  flattenCategoryPaths,
  useManagedCategories,
} from "@/lib/category-management";
import {
  useAdminProducts,
  useProducts,
  useAdminUsers,
  useAllOrders,
  useCreateProduct,
  useDeleteProduct,
  useDeleteUser,
  useUpdateOrderStatus,
  useUpdateProduct,
} from "@/lib/api/hooks";
import { productsApi } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import type {
  Order,
  OrderStatus,
  Product,
  ProductInput,
} from "@/lib/api/types";
import {
  decodeEntities,
  discountPercent,
  formatDate,
  formatPrice,
  orderStatusLabel,
  resolveImageUrl,
  toNumber,
  whatsappNumber,
} from "@/lib/format";
import { orderStatusClass } from "@/lib/status-styles";

const STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "En attente" },
  { value: "confirmed", label: "Confirmée" },
  { value: "on_livraison", label: "En cours de livraison" },
  { value: "delivered", label: "Livrée" },
  { value: "cancelled", label: "Annulée" },
];


interface ProductFormState {
  name: string;
  description: string;
  normal_price: string;
  promo_price: string;
  is_promo: boolean;
  stock: string;
  category: string;
  brand: string;
  image_url: string;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  description: "",
  normal_price: "",
  promo_price: "",
  is_promo: false,
  stock: "",
  category: "",
  brand: "",
  image_url: "",
};

const errorMessage = (error: unknown) => {
  if (error instanceof ApiError && Array.isArray(error.details)) {
    const fields = error.details
      .map((detail) =>
        detail && typeof detail === "object" && "path" in detail
          ? (detail as { path?: unknown }).path
          : null
      )
      .flatMap((path) => (Array.isArray(path) ? [path.join(".")] : []));

    if (fields.length > 0) {
      return `${error.message} : ${fields.join(", ")}`;
    }
  }

  return error instanceof Error ? error.message : "Une erreur est survenue";
};

const Admin = () => {
  const { user } = useAuth();

  const ordersQuery = useAllOrders();
  const usersQuery = useAdminUsers();

  const updateStatus = useUpdateOrderStatus();
  const createProduct = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const deleteUser = useDeleteUser();

  const [productPage, setProductPage] = useState(1);
  const productFormRef = useRef<HTMLDivElement>(null);
  const [productSearchInput, setProductSearchInput] = useState("");
  const [productSearch, setProductSearch] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setProductSearch(productSearchInput.trim());
      setProductPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [productSearchInput]);
  const orders = ordersQuery.data?.data ?? [];
  const [tab, setTab] = useState("orders");
  // The full product list is only loaded once the Produits tab is opened;
  // the stat card only needs the total, which a one-product request gives.
  const productsQuery = useAdminProducts(productPage, productSearch, {
    enabled: tab === "products",
  });
  const productCountQuery = useProducts({ limit: 1 });
  const products = productsQuery.data?.data ?? [];
  const users = usersQuery.data?.data ?? [];
  const productPagination = productsQuery.data?.pagination;

  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [clientFilter, setClientFilter] = useState<string | null>(null);
  const [historyClientId, setHistoryClientId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus | "">("");

  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageInputKey, setImageInputKey] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const { categories: managedCategories, addCategory, removeCategory } =
    useManagedCategories([]);
  const categories = flattenCategoryPaths(managedCategories).sort((a, b) =>
    a.localeCompare(b)
  );

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (statusFilter !== "all") {
      list = list.filter((order) => order.status === statusFilter);
    }
    if (clientFilter) {
      list = list.filter((order) => order.user_id === clientFilter);
    }
    return list;
  }, [orders, statusFilter, clientFilter]);

  const filteredClient = users.find((client) => client.id === clientFilter) ?? null;

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null;

  const revenue = useMemo(
    () =>
      orders
        .filter((order) => order.status !== "cancelled")
        .reduce((sum, order) => sum + toNumber(order.total), 0),
    [orders]
  );

  const openOrder = (order: Order) => {
    setSelectedOrderId(order.id);
    setDraftStatus(order.status);
  };

  const saveStatus = () => {
    if (!selectedOrder || !draftStatus) return;
    updateStatus.mutate(
      { id: selectedOrder.id, status: draftStatus },
      {
        onSuccess: () => {
          toast.success("Statut de la commande mis à jour");
          setDraftStatus(draftStatus);
        },
        onError: (error) => toast.error(errorMessage(error)),
      }
    );
  };

  const releasePreview = () => {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
  };

  const resetForm = () => {
    releasePreview();
    setForm(EMPTY_FORM);
    setEditingId(null);
    setImageFile(null);
    setImagePreview("");
    setImageInputKey((key) => key + 1);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Veuillez sélectionner un fichier image");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image trop volumineuse (5 Mo maximum)");
      event.target.value = "";
      return;
    }

    releasePreview();
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    releasePreview();
    setImageFile(null);
    setImagePreview("");
    setImageInputKey((key) => key + 1);
    setForm((current) => ({ ...current, image_url: "" }));
  };

  const startEdit = (product: Product) => {
    const price = toNumber(product.price);
    const compareAt = toNumber(product.compare_at_price);
    const hasPromo = compareAt > price;

    releasePreview();
    setImageFile(null);
    setImagePreview(product.image_url ?? "");
    setImageInputKey((key) => key + 1);
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description ?? "",
      normal_price: String(hasPromo ? compareAt : price),
      promo_price: hasPromo ? String(price) : "",
      is_promo: hasPromo,
      stock: String(product.stock),
      category: product.category ?? "",
      brand: decodeEntities(product.brand ?? ""),
      image_url: product.image_url ?? "",
    });
    productFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submitProduct = async (event: FormEvent) => {
    event.preventDefault();

    const normalPrice = Number(form.normal_price);
    const promoPrice = Number(form.promo_price);
    const stock = Number(form.stock);

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      form.normal_price.trim() === "" ||
      form.stock.trim() === "" ||
      !Number.isFinite(normalPrice) ||
      normalPrice < 0 ||
      !Number.isFinite(stock)
    ) {
      toast.error("Veuillez remplir correctement les champs obligatoires");
      return;
    }

    if (form.is_promo) {
      if (
        form.promo_price.trim() === "" ||
        !Number.isFinite(promoPrice) ||
        promoPrice <= 0 ||
        promoPrice >= normalPrice
      ) {
        toast.error("Le prix promo doit être inférieur au prix normal");
        return;
      }
    }

    let imageUrl = form.image_url.trim();

    if (imageFile) {
      setIsUploading(true);
      try {
        const uploaded = await productsApi.uploadImage(imageFile);
        imageUrl = uploaded.url;
      } catch (error) {
        toast.error(errorMessage(error));
        return;
      } finally {
        setIsUploading(false);
      }
    }

    const payload: ProductInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: form.is_promo ? promoPrice : normalPrice,
      compare_at_price: form.is_promo ? normalPrice : null,
      stock,
      category: form.category.trim(),
    };
    // When editing, an empty brand is sent too, so it can be removed.
    if (form.brand.trim() || editingId) payload.brand = form.brand.trim();
    if (imageUrl) payload.image_url = imageUrl;

    const onSuccess = () => {
      toast.success(editingId ? "Produit mis à jour" : "Produit ajouté");
      resetForm();
    };
    const onError = (error: unknown) => toast.error(errorMessage(error));

    if (editingId) {
      updateProductMutation.mutate(
        { id: editingId, input: payload },
        { onSuccess, onError }
      );
    } else {
      createProduct.mutate(payload, { onSuccess, onError });
    }
  };

  const removeProduct = (product: Product) => {
    if (!window.confirm(`Supprimer le produit « ${product.name} » ?`)) return;
    deleteProduct.mutate(product.id, {
      onSuccess: () => toast.success("Produit supprimé"),
      onError: (error) => toast.error(errorMessage(error)),
    });
  };

  const removeUser = (id: string, label: string) => {
    if (!window.confirm(`Supprimer le compte de ${label} ?`)) return;
    deleteUser.mutate(id, {
      onSuccess: () => toast.success("Client supprimé"),
      onError: (error) => toast.error(errorMessage(error)),
    });
  };

  const isSavingProduct =
    createProduct.isPending || updateProductMutation.isPending || isUploading;

  const formNormalPrice = Number(form.normal_price);
  const formPromoPrice = Number(form.promo_price);
  const formDiscount =
    form.is_promo && Number.isFinite(formNormalPrice) && Number.isFinite(formPromoPrice)
      ? discountPercent(formPromoPrice, formNormalPrice)
      : null;

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <div className="container mx-auto min-w-0 px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground">
            Tableau de bord admin
          </h1>
          <p className="text-muted-foreground mt-1">
            Connecté en tant que {user?.name || user?.email || "administrateur"}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Commandes
              </CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{ordersQuery.isLoading ? "—" : orders.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Chiffre d'affaires
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{ordersQuery.isLoading ? "—" : formatPrice(revenue)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Clients
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{usersQuery.isLoading ? "—" : users.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Produits
              </CardTitle>
              <Boxes className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {productCountQuery.data
                  ? productCountQuery.data.pagination.total.toLocaleString("fr-FR")
                  : "—"}
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="max-md:flex max-md:w-full max-md:justify-start max-md:overflow-x-auto">
            <TabsTrigger value="orders">Commandes</TabsTrigger>
            <TabsTrigger value="products">Produits</TabsTrigger>
            <TabsTrigger value="brands">Marques</TabsTrigger>
            <TabsTrigger value="recommendations">Accueil</TabsTrigger>
            <TabsTrigger value="reviews">Avis</TabsTrigger>
            <TabsTrigger value="black-friday">Black Friday</TabsTrigger>
            <TabsTrigger value="clients">Clients</TabsTrigger>
          </TabsList>

          {/* ------------------------------ Commandes ------------------------------ */}
          <TabsContent value="orders" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={statusFilter === "all" ? "default" : "outline"}
                onClick={() => setStatusFilter("all")}
              >
                Toutes ({orders.length})
              </Button>
              {STATUSES.map((status) => (
                <Button
                  key={status.value}
                  size="sm"
                  variant={statusFilter === status.value ? "default" : "outline"}
                  onClick={() => setStatusFilter(status.value)}
                >
                  {status.label} (
                  {orders.filter((order) => order.status === status.value).length})
                </Button>
              ))}
            </div>

            {filteredClient && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-4 py-2 text-sm">
                <span>
                  Commandes de{" "}
                  <strong>{filteredClient.name || filteredClient.email}</strong>
                </span>
                <Button size="sm" variant="ghost" onClick={() => setClientFilter(null)}>
                  Effacer le filtre
                </Button>
              </div>
            )}

            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Commande</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordersQuery.isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        Chargement…
                      </TableCell>
                    </TableRow>
                  ) : ordersQuery.isError ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-destructive">
                        Impossible de charger les commandes.
                      </TableCell>
                    </TableRow>
                  ) : filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        Aucune commande.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          #{order.id.slice(0, 8)}
                        </TableCell>
                        <TableCell>{formatDate(order.created_at)}</TableCell>
                        <TableCell>{formatPrice(order.total)}</TableCell>
                        <TableCell className="max-md:whitespace-nowrap">
                          <Badge className={`border-0 ${orderStatusClass(order.status)}`}>
                            {orderStatusLabel(order.status)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline" onClick={() => openOrder(order)}>
                            Voir
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {selectedOrder && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between gap-4">
                    <span>Commande #{selectedOrder.id.slice(0, 8)}</span>
                    <Badge className={`border-0 ${orderStatusClass(selectedOrder.status)}`}>
                      {orderStatusLabel(selectedOrder.status)}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                    <div className="space-y-2">
                      <Label>Changer le statut</Label>
                      <Select
                        value={draftStatus}
                        onValueChange={(value) => setDraftStatus(value as OrderStatus)}
                      >
                        <SelectTrigger className="w-56">
                          <SelectValue placeholder="Choisir un statut" />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                              {status.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      onClick={saveStatus}
                      disabled={
                        !draftStatus ||
                        draftStatus === selectedOrder.status ||
                        updateStatus.isPending
                      }
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Mettre à jour
                    </Button>
                    <Button variant="ghost" onClick={() => setSelectedOrderId(null)}>
                      Fermer
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {selectedOrder.items.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Aucun article.</p>
                    ) : (
                      selectedOrder.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-4 border-b border-border pb-3 last:border-b-0 last:pb-0"
                        >
                          <img
                            src={resolveImageUrl(item.product?.image_url, 200)}
                            alt={item.product?.name ?? "Produit"}
                            className="w-14 h-14 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-foreground">
                              {item.product?.name ?? "Produit"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {formatPrice(item.price)} × {item.quantity}
                            </p>
                          </div>
                          <p className="font-semibold text-foreground">
                            {formatPrice(toNumber(item.price) * item.quantity)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex justify-between border-t pt-4 text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(selectedOrder.total)}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ------------------------------- Produits ------------------------------ */}
          <TabsContent value="products" className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={productSearchInput}
                  onChange={(event) => setProductSearchInput(event.target.value)}
                  placeholder="Rechercher un produit par nom ou marque…"
                  aria-label="Rechercher un produit"
                  className="pl-9"
                />
              </div>
              <Button
                type="button"
                onClick={() => {
                  resetForm();
                  productFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                <Plus className="h-4 w-4" />
                Ajouter un produit
              </Button>
            </div>

            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produit</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Prix</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productsQuery.isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        Chargement…
                      </TableCell>
                    </TableRow>
                  ) : productsQuery.isError ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-destructive">
                        Impossible de charger les produits :{" "}
                        {errorMessage(productsQuery.error)}
                      </TableCell>
                    </TableRow>
                  ) : products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        Aucun produit.
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((product) => {
                      const promo = discountPercent(
                        product.price,
                        product.compare_at_price
                      );
                      return (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <img
                                src={resolveImageUrl(product.image_url, 200)}
                                alt={product.name}
                                onError={(event) => {
                                  event.currentTarget.onerror = null;
                                  event.currentTarget.src = "/placeholder.svg";
                                }}
                                className="w-10 h-10 rounded object-cover"
                              />
                              <span className="font-medium">{product.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>{product.category}</TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="whitespace-nowrap font-medium">
                                  {formatPrice(product.price)}
                                </span>
                                {promo !== null && (
                                  <Badge className="bg-destructive text-destructive-foreground hover:bg-destructive">
                                    Promo -{promo} %
                                  </Badge>
                                )}
                              </div>
                              {promo !== null && (
                                <span className="text-xs text-muted-foreground line-through">
                                  {formatPrice(product.compare_at_price)}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {product.stock <= 0 ? (
                              <Badge variant="outline" className="border-destructive/40 text-destructive">
                                Rupture
                              </Badge>
                            ) : product.stock < 5 ? (
                              <span className="font-medium text-brand-gold-text">{product.stock}</span>
                            ) : (
                              product.stock
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="icon"
                                variant="outline"
                                onClick={() => startEdit(product)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="outline"
                                onClick={() => removeProduct(product)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            {productPagination && productPagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={productPage === 1 || productsQuery.isFetching}
                  onClick={() => setProductPage((page) => page - 1)}
                >
                  Précédent
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {productPagination.page} sur {productPagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    productPage === productPagination.totalPages ||
                    productsQuery.isFetching
                  }
                  onClick={() => setProductPage((page) => page + 1)}
                >
                  Suivant
                </Button>
              </div>
            )}
            <Card ref={productFormRef} className="scroll-mt-40">
              <CardHeader>
                <CardTitle>
                  {editingId ? "Modifier le produit" : "Ajouter un produit"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={submitProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="product-name">Nom *</Label>
                    <Input
                      id="product-name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Crème hydratante"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="product-description">Description *</Label>
                    <Textarea
                      id="product-description"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Description du produit"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="product-price">Prix normal (Dhs) *</Label>
                    <Input
                      id="product-price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.normal_price}
                      onChange={(e) =>
                        setForm({ ...form, normal_price: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="product-stock">Stock *</Label>
                    <Input
                      id="product-stock"
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="product-category">Catégorie *</Label>
                    <Select
                      value={form.category}
                      onValueChange={(category) => setForm({ ...form, category })}
                    >
                      <SelectTrigger id="product-category">
                        <SelectValue
                          placeholder={
                            "Sélectionner une catégorie"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="product-brand">Marque</Label>
                    <BrandPicker
                      id="product-brand"
                      value={form.brand}
                      onChange={(brand) => setForm((current) => ({ ...current, brand }))}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="product-image">Image</Label>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                        {imagePreview ? (
                          <img
                            src={resolveImageUrl(imagePreview, 400)}
                            alt="Aperçu du produit"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <Input
                          key={imageInputKey}
                          id="product-image"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                          onChange={handleImageChange}
                          disabled={isUploading}
                        />
                        <p className="text-xs text-muted-foreground">
                          JPG, PNG, WebP, GIF ou AVIF — 5 Mo maximum.
                        </p>
                        {imagePreview && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={clearImage}
                            disabled={isUploading}
                          >
                            <X className="h-4 w-4 mr-2" />
                            Retirer l'image
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4 rounded-lg border bg-muted/30 p-4 md:col-span-2">
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <Label htmlFor="product-promo">Mettre en promotion</Label>
                        <p className="text-xs text-muted-foreground">
                          Le client verra le prix normal barré et le prix promo.
                        </p>
                      </div>
                      <Switch
                        id="product-promo"
                        checked={form.is_promo}
                        onCheckedChange={(checked) =>
                          setForm({ ...form, is_promo: checked })
                        }
                        disabled={isSavingProduct}
                      />
                    </div>

                    {form.is_promo && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="product-promo-price">Prix promo (Dhs) *</Label>
                          <Input
                            id="product-promo-price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.promo_price}
                            onChange={(e) =>
                              setForm({ ...form, promo_price: e.target.value })
                            }
                          />
                        </div>
                        <div className="flex flex-col justify-end">
                          <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm">
                            {formDiscount !== null ? (
                              <>
                                <Badge className="bg-destructive text-destructive-foreground hover:bg-destructive">
                                  -{formDiscount} %
                                </Badge>
                                <span className="font-semibold">
                                  {formatPrice(formPromoPrice)}
                                </span>
                                <span className="text-muted-foreground line-through">
                                  {formatPrice(formNormalPrice)}
                                </span>
                              </>
                            ) : (
                              <span className="text-muted-foreground">
                                Le prix promo doit être inférieur au prix normal.
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-end gap-2 md:col-span-2">
                    <Button type="submit" disabled={isSavingProduct}>
                      <Check className="h-4 w-4 mr-2" />
                      {isUploading
                        ? "Envoi de l'image..."
                        : editingId
                          ? "Enregistrer"
                          : "Ajouter"}
                    </Button>
                    {editingId && (
                      <Button type="button" variant="ghost" onClick={resetForm}>
                        <X className="h-4 w-4 mr-2" />
                        Annuler
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Catégories du catalogue</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    value={newCategory}
                    onChange={(event) => setNewCategory(event.target.value)}
                    placeholder="Santé & Bien-être/Dermatologie"
                    aria-label="Nouvelle catégorie ou sous-catégorie"
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      if (!newCategory.trim()) return;
                      addCategory(newCategory);
                      setNewCategory("");
                    }}
                  >
                    Ajouter catégorie
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Utilisez <code>Catégorie/Sous-catégorie</code> pour créer une
                  sous-catégorie. Les changements sont immédiatement visibles
                  dans la navigation.
                </p>
                <div className="max-h-72 space-y-2 overflow-y-auto rounded-md border p-3">
                  {categories.map((category) => (
                    <div
                      key={category}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span>{category}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                          if (window.confirm(`Supprimer la catégorie « ${category} » de la navigation ?`)) {
                            removeCategory(category);
                          }
                        }}
                      >
                        Supprimer
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ------------------------ Page d'accueil (sélections) ------------------------ */}
          <TabsContent value="brands">
            <BrandsPanel />
          </TabsContent>

          <TabsContent value="recommendations">
            <RecommendationsPanel />
          </TabsContent>

          <TabsContent value="reviews">
            <ReviewsPanel enabled={tab === "reviews"} />
          </TabsContent>

          <TabsContent value="black-friday" className="space-y-6">
            <BlackFridayPanel />
          </TabsContent>

          {/* -------------------------------- Clients ------------------------------ */}
          <TabsContent value="clients">
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Inscrit le</TableHead>
                    <TableHead>Commandes</TableHead>
                    <TableHead>Total dépensé</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersQuery.isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        Chargement…
                      </TableCell>
                    </TableRow>
                  ) : usersQuery.isError ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-destructive">
                        Impossible de charger les clients.
                      </TableCell>
                    </TableRow>
                  ) : users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        Aucun client.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((client) => {
                      const clientOrders = orders.filter(
                        (order) => order.user_id === client.id
                      );
                      const spent = clientOrders
                        .filter((order) => order.status !== "cancelled")
                        .reduce((sum, order) => sum + toNumber(order.total), 0);
                      return (
                        <TableRow key={client.id}>
                          <TableCell className="font-medium">
                            {client.name || "—"}
                          </TableCell>
                          <TableCell>{client.email}</TableCell>
                          <TableCell className="whitespace-nowrap">
                            {client.phone ? (
                              <div className="flex items-center gap-2">
                                <a
                                  href={`tel:${client.phone.replace(/\s/g, "")}`}
                                  className="hover:text-primary hover:underline"
                                >
                                  {client.phone}
                                </a>
                                <a
                                  href={`https://wa.me/${whatsappNumber(client.phone)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary hover:underline"
                                >
                                  WhatsApp
                                </a>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {client.created_at ? formatDate(client.created_at) : "—"}
                          </TableCell>
                          <TableCell>{clientOrders.length}</TableCell>
                          <TableCell>{formatPrice(spent)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => setHistoryClientId(client.id)}
                              >
                                <History className="mr-1 h-4 w-4" />
                                Historique
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setClientFilter(client.id);
                                  setTab("orders");
                                }}
                              >
                                Voir commandes
                              </Button>
                              {client.id !== user?.id && (
                                <Button
                                  size="icon"
                                  variant="outline"
                                  onClick={() =>
                                    removeUser(client.id, client.name || client.email)
                                  }
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            <ClientHistorySheet
              client={users.find((client) => client.id === historyClientId) ?? null}
              onClose={() => setHistoryClientId(null)}
            />
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default Admin;
