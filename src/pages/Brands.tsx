import { useState } from "react";
import { Search } from "lucide-react";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BrandCard from "@/components/BrandCard";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrands } from "@/lib/api/hooks";
import { normalizeText } from "@/lib/format";

const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5";

const Brands = () => {
  const { data: brands, isLoading, isError } = useBrands();
  const [search, setSearch] = useState("");
  const shown = (brands ?? []).filter((brand) =>
    normalizeText(brand.name).includes(normalizeText(search))
  );

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <main className="container mx-auto min-w-0 px-4 py-8">
        <h1 className="text-3xl font-heading font-bold">Nos marques</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choisissez une marque pour voir toute sa collection.
        </p>

        <div className="relative my-6 max-w-md">
          <Search
            aria-hidden
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une marque..."
            aria-label="Rechercher une marque"
            className="pl-9"
          />
        </div>

        {isLoading ? (
          <div className={GRID}>
            {Array.from({ length: 10 }, (_, index) => (
              <Skeleton key={index} className="aspect-square rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <p className="py-16 text-center text-destructive">Impossible de charger les marques.</p>
        ) : shown.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            {search ? `Aucune marque ne correspond à « ${search} ».` : "Aucune marque pour le moment."}
          </p>
        ) : (
          <ul className={GRID}>
            {shown.map((brand) => (
              <li key={brand.id}>
                <BrandCard brand={brand} />
              </li>
            ))}
          </ul>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Brands;
