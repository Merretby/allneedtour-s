import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PriceFilter from "@/components/PriceFilter";

export type ProductSortOption = "default" | "price_asc" | "price_desc";

const SORT_LABELS: Record<ProductSortOption, string> = {
  default: "Pertinence",
  price_asc: "Prix : bas → élevé",
  price_desc: "Prix : élevé → bas",
};

interface ProductFiltersProps {
  search: string;
  /** Called 300 ms after the visitor stops typing. */
  onSearchChange: (search: string) => void;
  sort: ProductSortOption;
  onSortChange: (sort: ProductSortOption) => void;
  /** Price filter; left out while the price range is still unknown. */
  price?: {
    min: number;
    max: number;
    value: [number, number];
    onChange: (value: [number, number]) => void;
  };
  /** Sub-category picker; left out on pages without sub-categories. */
  subcategory?: {
    /** "" means every sub-category. */
    value: string;
    options: string[];
    onChange: (value: string) => void;
  };
  autoFocusSearch?: boolean;
  searchPlaceholder?: string;
}

/** Radix Select needs a non-empty value for "all". */
const ALL_SUBCATEGORIES = "__all__";

const ProductFilters = ({
  search,
  onSearchChange,
  sort,
  onSortChange,
  price,
  subcategory,
  autoFocusSearch = false,
  searchPlaceholder = "Rechercher un produit, une marque...",
}: ProductFiltersProps) => {
  const [text, setText] = useState(search);
  const inputRef = useRef<HTMLInputElement>(null);
  // Latest callback, so the debounce timer never calls a stale one.
  const onSearchChangeRef = useRef(onSearchChange);
  onSearchChangeRef.current = onSearchChange;

  // Follow outside changes (e.g. a new ?q= in the address bar).
  useEffect(() => {
    setText(search);
  }, [search]);

  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => onSearchChangeRef.current(trimmed), 300);
    return () => clearTimeout(timer);
  }, [text, search]);

  useEffect(() => {
    if (autoFocusSearch) inputRef.current?.focus();
  }, [autoFocusSearch]);

  return (
    <section
      aria-label="Filtres"
      className="mb-8 space-y-4 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          role="search"
          className="relative flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            onSearchChangeRef.current(text.trim());
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Rechercher dans les produits"
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-ring [&::-webkit-search-cancel-button]:hidden"
          />
          {text && (
            <button
              type="button"
              aria-label="Effacer la recherche"
              onClick={() => {
                setText("");
                onSearchChangeRef.current("");
                inputRef.current?.focus();
              }}
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {subcategory && subcategory.options.length > 0 && (
          <Select
            value={subcategory.value || ALL_SUBCATEGORIES}
            onValueChange={(value) =>
              subcategory.onChange(value === ALL_SUBCATEGORIES ? "" : value)
            }
          >
            <SelectTrigger className="h-10 sm:w-64" aria-label="Filtrer par sous-catégorie">
              <span className="mr-1 shrink-0 text-muted-foreground">Catégorie :</span>
              <span className="min-w-0 truncate text-left">
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_SUBCATEGORIES}>Toutes</SelectItem>
              {subcategory.options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Select value={sort} onValueChange={(value) => onSortChange(value as ProductSortOption)}>
          <SelectTrigger className="h-10 sm:w-64" aria-label="Trier les produits">
            <span className="mr-1 text-muted-foreground">Trier :</span>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(SORT_LABELS) as ProductSortOption[]).map((option) => (
              <SelectItem key={option} value={option}>
                {SORT_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {price && <PriceFilter {...price} />}
    </section>
  );
};

export default ProductFilters;
