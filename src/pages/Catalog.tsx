import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BrandStrip from "@/components/BrandStrip";
import ProductCard from "@/components/ProductCard";
import ProductGridSkeleton from "@/components/ProductGridSkeleton";
import ProductFilters, { type ProductSortOption } from "@/components/ProductFilters";
import { Button } from "@/components/ui/button";
import { useProducts } from "@/lib/api/hooks";
import { ApiError } from "@/lib/api/client";

interface CatalogProps {
  /** Show only this brand's products (its page in "Marques"). */
  brand?: { slug: string; name: string };
}

const Catalog = ({ brand }: CatalogProps) => {
  const [page, setPage] = useState(1);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);
  const [priceRange, setPriceRange] = useState<[number, number] | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q")?.trim() ?? "";
  const setSearch = (next: string) =>
    setSearchParams(next ? { q: next } : {}, { replace: true });
  const [sort, setSort] = useState<ProductSortOption>("default");
  // The header's search button opens this page with the cursor in the search box.
  const location = useLocation();
  const focusSearch = Boolean((location.state as { focusSearch?: boolean } | null)?.focusSearch);
  const productsQuery = useProducts({
    search: search || undefined,
    brand: brand?.slug,
    sort: sort === "default" ? undefined : sort,
    page,
    limit: 24,
    minPrice: priceRange?.[0],
    maxPrice: priceRange?.[1],
    withPriceRange: true,
  }, { keepPrevious: true });
  const { data, isLoading, isError } = productsQuery;
  // True while new results load behind the current ones (page or price change).
  const isUpdating = productsQuery.isPlaceholderData;
  const products = data?.data ?? [];
  const pagination = data?.pagination;
  const errorMessage =
    productsQuery.error instanceof ApiError
      ? productsQuery.error.message
      : "Vérifiez que l'API est démarrée.";
  const bounds = data?.priceRange;

  const isPriceFiltered = Boolean(
    bounds &&
      priceRange &&
      (priceRange[0] > Math.floor(bounds.min) || priceRange[1] < Math.ceil(bounds.max))
  );

  useEffect(() => {
    if (!bounds) return;
    setPriceRange((current) => current ?? [Math.floor(bounds.min), Math.ceil(bounds.max)]);
  }, [bounds]);

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <main className="container mx-auto min-w-0 px-4 py-8">
        {!brand && !search && <BrandStrip />}

        <div className="mb-8">
          {brand && (
            <Link
              to="/marques"
              className="mb-2 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Toutes les marques
            </Link>
          )}
          <h1 className="text-3xl font-heading font-bold">
            {brand
              ? brand.name || "\u00a0"
              : search
                ? `Résultats pour « ${search} »`
                : "Tous les produits"}
          </h1>
          {pagination && (
            <p className="mt-2 text-sm text-muted-foreground">
              {pagination.total.toLocaleString("fr-FR")}{" "}
              {pagination.total > 1 ? "produits disponibles" : "produit disponible"}
            </p>
          )}
        </div>

        {isLoading && <ProductGridSkeleton />}

        {isError && (
          <p className="py-16 text-center text-destructive">
            Impossible de charger les produits. {errorMessage}
          </p>
        )}

        <ProductFilters
          search={search}
          onSearchChange={(next) => {
            setSearch(next);
            setPriceRange(null);
            setPage(1);
          }}
          sort={sort}
          onSortChange={(next) => {
            setSort(next);
            setPage(1);
          }}
          autoFocusSearch={focusSearch}
          searchPlaceholder={brand?.name ? `Rechercher chez ${brand.name}...` : undefined}
          price={
            bounds
              ? {
                  min: Math.floor(bounds.min),
                  max: Math.ceil(bounds.max),
                  value: priceRange ?? [Math.floor(bounds.min), Math.ceil(bounds.max)],
                  onChange: (nextRange) => {
                    setPriceRange(nextRange);
                    setPage(1);
                  },
                }
              : undefined
          }
        />

        {!isLoading && !isError && products.length > 0 && (
          <div
            aria-busy={isUpdating}
            className={`grid grid-cols-3 gap-2 transition-opacity sm:gap-6 lg:grid-cols-4 ${
              isUpdating ? "pointer-events-none opacity-50" : ""
            }`}
          >
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <p className="py-16 text-center text-muted-foreground">
            {isPriceFiltered
              ? "Aucun produit dans cette fourchette de prix."
              : search
                ? `Aucun produit ne correspond à « ${search} ».`
                : "Aucun produit disponible."}
          </p>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1 || isLoading}
              onClick={() => setPage((current) => current - 1)}
            >
              Précédent
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {pagination.page} sur {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === pagination.totalPages || isLoading}
              onClick={() => setPage((current) => current + 1)}
            >
              Suivant
            </Button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Catalog;
