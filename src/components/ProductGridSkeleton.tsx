import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder cards shown while a product grid is loading. */
const ProductGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div
    aria-busy="true"
    aria-label="Chargement des produits"
    className="grid grid-cols-3 gap-2 sm:gap-6 lg:grid-cols-4"
  >
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="overflow-hidden rounded-xl border border-border bg-card">
        <Skeleton className="aspect-square w-full rounded-none" />
        <div className="space-y-2 p-2 md:space-y-3 md:p-4">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-8 md:h-9 w-full rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

export default ProductGridSkeleton;
