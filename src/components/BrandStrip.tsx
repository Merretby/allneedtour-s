import { useMemo } from "react";
import { Link } from "react-router-dom";
import BrandCard from "@/components/BrandCard";
import { useBrands } from "@/lib/api/hooks";

/** "Nos marques" row at the top of the catalogue, biggest collections first. */
const BrandStrip = () => {
  const { data: brands } = useBrands();
  const sorted = useMemo(
    () => [...(brands ?? [])].sort((a, b) => b.products - a.products),
    [brands]
  );
  if (sorted.length === 0) return null;

  return (
    <section aria-labelledby="brand-strip-title" className="mb-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="brand-strip-title" className="text-xl font-heading font-bold">
          Nos marques
        </h2>
        <Link to="/marques" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Toutes les marques
        </Link>
      </div>
      <ul className="flex snap-x gap-3 overflow-x-auto pb-3">
        {sorted.map((brand) => (
          <li key={brand.id} className="w-32 shrink-0 snap-start sm:w-40">
            <BrandCard brand={brand} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default BrandStrip;
