import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  useAddToCart,
  useFavorites,
  useProduct,
  useProducts,
  useToggleFavorite,
} from "@/lib/api/hooks";
import {
  discountPercent,
  formatPrice,
  productPath,
  resolveImageUrl,
  toNumber,
} from "@/lib/format";
import { ApiError } from "@/lib/api/client";
import { addRecentlyViewed } from "@/lib/recently-viewed";

const toSlug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: product, isLoading, isError } = useProduct(id);

  // Remember the product for the "Historique" page (once the real data is in).
  useEffect(() => {
    if (product?.created_at) addRecentlyViewed(product);
  }, [product]);
  const addToCart = useAddToCart();
  const toggleFavorite = useToggleFavorite();
  const { data: favorites } = useFavorites();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [id]);

  const { data: similar } = useProducts(
    { category: product?.category, limit: 5 },
    { enabled: Boolean(product?.category) }
  );

  // Old links use the product id: show the readable address instead.
  useEffect(() => {
    if (product?.slug && id !== product.slug) {
      navigate(productPath(product), { replace: true });
    }
  }, [product, id, navigate]);

  const isFavorite = Boolean(
    product && favorites?.some((item) => item.product_id === product.id)
  );

  const requireAuth = (message: string): boolean => {
    if (!isAuthenticated) {
      toast.info(message);
      navigate("/auth");
      return false;
    }
    return true;
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (!requireAuth("Connectez-vous pour ajouter au panier")) return;

    try {
      await addToCart.mutateAsync({ productId: product.id, quantity });
      toast.success("Produit ajouté au panier");
      setTimeout(() => navigate("/cart"), 600);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Impossible d'ajouter au panier");
    }
  };

  const handleToggleFavorite = async () => {
    if (!product) return;
    if (!requireAuth("Connectez-vous pour gérer vos favoris")) return;

    try {
      const result = await toggleFavorite.mutateAsync(product.id);
      toast.success(result.added ? "Ajouté aux favoris" : "Retiré des favoris");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Impossible de modifier les favoris");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <TopBar />
        <Header />
        <Navigation />
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-muted-foreground">Chargement du produit…</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen bg-background">
        <TopBar />
        <Header />
        <Navigation />
        <div className="container mx-auto px-4 py-20 text-center">
          <ShoppingCart className="h-24 w-24 mx-auto mb-6 text-muted-foreground" />
          <h1 className="text-3xl font-heading font-bold mb-4">Produit non trouvé</h1>
          <p className="text-muted-foreground mb-8">
            Désolé, ce produit n'existe pas ou n'est plus disponible.
          </p>
          <Button onClick={() => navigate("/")} size="lg">
            Retour à l'accueil
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const price = toNumber(product.price);
  const compareAt = toNumber(product.compare_at_price);
  const promo = discountPercent(price, compareAt);
  const inStock = product.stock > 0;
  const similarProducts = (similar?.data ?? [])
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <main className="container mx-auto min-w-0 px-4 py-6 md:py-10">
        <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="hover:text-foreground">Accueil</Link>
            </li>
            <ChevronRight aria-hidden className="h-3.5 w-3.5" />
            <li>
              <Link
                to={`/category/${toSlug(product.category)}?category=${encodeURIComponent(product.category)}`}
                className="hover:text-foreground"
              >
                {product.category}
              </Link>
            </li>
            <ChevronRight aria-hidden className="h-3.5 w-3.5" />
            <li className="line-clamp-1 text-foreground">{product.name}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-14">
          {/* Image */}
          <div className="md:sticky md:top-40 md:self-start">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-card">
              <img
                src={resolveImageUrl(product.image_url)}
                alt={product.name}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = "/placeholder.svg";
                }}
                className="h-full w-full object-contain"
              />
              {promo !== null && (
                <span className="absolute left-4 top-4 rounded-full bg-destructive px-3 py-1 text-sm font-semibold text-destructive-foreground">
                  -{promo} %
                </span>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div className="space-y-2">
              {product.brand && (
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  {product.brand}
                </p>
              )}
              <h1 className="font-body text-2xl font-semibold leading-tight tracking-normal text-foreground md:text-3xl">
                {product.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-foreground">{formatPrice(price)}</span>
              {promo !== null && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(compareAt)}
                </span>
              )}
            </div>

            <p className={`flex items-center gap-2 text-sm font-medium ${inStock ? "text-brand-green-text" : "text-destructive"}`}>
              <span className={`h-2 w-2 rounded-full ${inStock ? "bg-success" : "bg-destructive"}`} />
              {inStock
                ? product.stock < 5
                  ? `Plus que ${product.stock} en stock`
                  : "En stock"
                : "Rupture de stock"}
            </p>

            <div className="flex flex-wrap gap-3">
              <div className="flex h-11 items-center rounded-full border border-border bg-card">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={!inStock || quantity <= 1}
                  aria-label="Diminuer la quantité"
                  className="flex h-full w-11 items-center justify-center rounded-l-full hover:bg-secondary disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-medium" aria-live="polite">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))}
                  disabled={!inStock || quantity >= product.stock}
                  aria-label="Augmenter la quantité"
                  className="flex h-full w-11 items-center justify-center rounded-r-full hover:bg-secondary disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                disabled={addToCart.isPending || !inStock}
                className="h-11 min-w-[200px] flex-1 gap-2 rounded-full"
              >
                <ShoppingCart className="h-5 w-5" />
                {!inStock
                  ? "Rupture de stock"
                  : addToCart.isPending
                  ? "Ajout..."
                  : "Ajouter au panier"}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleToggleFavorite}
                aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                className="h-11 w-11 rounded-full"
              >
                <Heart className={`h-5 w-5 ${isFavorite ? "fill-highlight text-highlight" : ""}`} />
              </Button>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-3 rounded-2xl border border-border bg-card p-4 text-sm">
              <li className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-muted-foreground" />
                Livraison offerte dès 60 Dhs
              </li>
              <li className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 shrink-0 text-muted-foreground" />
                Retours sous 14 jours
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-muted-foreground" />
                Paiement sécurisé
              </li>
            </ul>

            {product.description && (
              <section className="space-y-2 border-t border-border pt-6">
                <h2 className="text-lg font-heading font-semibold">Description</h2>
                <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                  {product.description}
                </p>
              </section>
            )}
          </div>
        </div>

        {similarProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-heading font-bold">Vous aimerez aussi</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {similarProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
