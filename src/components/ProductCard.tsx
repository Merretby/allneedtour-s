import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { Product } from "@/lib/api/types";
import { useAddToCart, useFavorites, useSeedProduct, useToggleFavorite } from "@/lib/api/hooks";
import { useAuth } from "@/context/AuthContext";
import { formatPrice, productPath, resolveImageUrl, toNumber } from "@/lib/format";
import { ApiError } from "@/lib/api/client";

interface ProductCardProps {
  product: Product;
  promoLabel?: string;
}

const ProductCard = ({ product, promoLabel = "Promo" }: ProductCardProps) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const addToCart = useAddToCart();
  const seedProduct = useSeedProduct();
  const toggleFavorite = useToggleFavorite();
  const { data: favorites } = useFavorites();
  // A product whose picture no longer loads is left out of the grid.
  const [imageBroken, setImageBroken] = useState(false);

  const isFavorite = Boolean(favorites?.some((item) => item.product_id === product.id));
  const compareAt = toNumber(product.compare_at_price);
  const price = toNumber(product.price);

  const handleAddToCart = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      toast.info("Connectez-vous pour ajouter au panier");
      navigate("/auth");
      return;
    }

    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: 1 });
      toast.success("Produit ajouté au panier");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Impossible d'ajouter au panier");
    }
  };

  const handleToggleFavorite = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      toast.info("Connectez-vous pour gérer vos favoris");
      navigate("/auth");
      return;
    }

    try {
      const result = await toggleFavorite.mutateAsync(product.id);
      toast.success(result.added ? "Ajouté aux favoris" : "Retiré des favoris");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Impossible de modifier les favoris");
    }
  };

  if (imageBroken) return null;

  return (
    <div
      onClick={() => {
        seedProduct(product);
        navigate(productPath(product));
      }}
      className="group bg-card rounded-xl overflow-hidden shadow-sm hover-lift border border-border cursor-pointer max-md:flex max-md:h-full max-md:flex-col"
    >
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <img
          src={resolveImageUrl(product.image_url, 400)}
          alt={product.name}
          loading="lazy"
          onError={() => setImageBroken(true)}
          className="w-full h-full object-cover group-hover:scale-110 smooth-transition"
        />
        <button
          onClick={handleToggleFavorite}
          aria-label="Ajouter aux favoris"
          className="absolute top-1 right-1 p-1.5 md:top-3 md:right-3 md:p-2 bg-card/80 backdrop-blur-sm rounded-full hover:bg-card smooth-transition"
        >
          <Heart
            className={`h-3.5 w-3.5 md:h-4 md:w-4 ${isFavorite ? "fill-highlight text-highlight" : "text-foreground"}`}
          />
        </button>
        {compareAt > price && (
          <span className="absolute top-1 left-1 md:top-3 md:left-3 bg-highlight text-highlight-foreground px-1.5 py-0.5 md:px-2 md:py-1 rounded-full text-[10px] md:text-xs font-semibold">
            {promoLabel}
          </span>
        )}
      </div>
      <div className="p-2 space-y-1.5 max-md:flex max-md:flex-1 max-md:flex-col md:p-4 md:space-y-3">
        <h3 className="font-sans font-medium text-xs leading-snug md:text-sm text-foreground line-clamp-2 min-h-[2rem] md:min-h-[2.5rem]">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 max-md:flex-1 max-md:flex-wrap max-md:content-start max-md:gap-x-1.5 max-md:gap-y-0">
          <span className="text-sm md:text-lg font-semibold text-foreground">{formatPrice(price)}</span>
          {compareAt > price && (
            <span className="text-[10px] md:text-sm text-muted-foreground line-through">
              {formatPrice(compareAt)}
            </span>
          )}
        </div>
        <Button
          onClick={handleAddToCart}
          disabled={addToCart.isPending || product.stock <= 0}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full gap-1 md:gap-2 max-md:h-8 max-md:px-1 max-md:text-xs"
        >
          <ShoppingCart className="h-3.5 w-3.5 md:h-4 md:w-4" />
          {product.stock <= 0 ? (
            "Rupture de stock"
          ) : (
            <span>
              Ajouter<span className="max-md:sr-only"> au panier</span>
            </span>
          )}
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;
