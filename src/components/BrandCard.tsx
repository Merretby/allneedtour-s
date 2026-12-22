import { Link } from "react-router-dom";
import type { Brand } from "@/lib/api/endpoints";
import { resolveImageUrl } from "@/lib/format";
import { cn } from "@/lib/utils";

/** A brand tile: one of its products, its name, and a link to its collection. */
const BrandCard = ({ brand, className }: { brand: Brand; className?: string }) => (
  <Link
    to={`/marques/${brand.slug}`}
    className={cn(
      "group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-highlight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      className
    )}
  >
    <span className="relative block aspect-[4/3] bg-white">
      <img
        src={resolveImageUrl(brand.cover, 400)}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
      />
    </span>
    <span className="border-t border-border px-2 py-2.5 text-center">
      <span className="block truncate text-sm font-semibold text-foreground sm:text-base">
        {brand.name}
      </span>
      <span className="block text-xs text-muted-foreground">
        {brand.products} {brand.products > 1 ? "produits" : "produit"}
      </span>
    </span>
  </Link>
);

export default BrandCard;
