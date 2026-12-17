import { Link } from "react-router-dom";
import { Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import {
  clearRecentlyViewed,
  removeRecentlyViewed,
  useRecentlyViewed,
} from "@/lib/recently-viewed";

const History = () => {
  const products = useRecentlyViewed();

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <main className="container mx-auto min-w-0 px-4 py-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">Historique</h1>
            <p className="mt-1 text-muted-foreground">
              Les produits que vous avez consultés récemment sur cet appareil.
            </p>
          </div>
          {products.length > 0 && (
            <Button variant="outline" onClick={clearRecentlyViewed}>
              Effacer l’historique
            </Button>
          )}
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
            <Clock className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
            <p className="text-lg font-semibold">Aucun produit consulté pour l’instant</p>
            <p className="mt-1 text-muted-foreground">
              Les produits que vous ouvrez apparaîtront ici.
            </p>
            <Button asChild className="mt-6">
              <Link to="/products">Découvrir les produits</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <div key={product.id} className="flex flex-col gap-1">
                <ProductCard product={product} />
                <button
                  type="button"
                  aria-label={`Retirer ${product.name} de l’historique`}
                  onClick={() => removeRecentlyViewed(product.id)}
                  className="inline-flex items-center justify-center gap-1 self-center rounded-full px-3 py-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                  Retirer
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default History;
