import { useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/client";
import { useAddBrand, useAdminBrands, useBrandSuggestions } from "@/lib/api/hooks";
import { brandKey } from "@/lib/format";
import { useDebounced } from "@/lib/useDebounced";
import { cn } from "@/lib/utils";

interface BrandPickerProps {
  id: string;
  value: string;
  onChange: (brand: string) => void;
}

interface Option {
  key: string;
  name: string;
  products?: number;
  group: string;
  isNew?: boolean;
}

/** Product form field: pick one of the shop's brands, or create a new one. */
const BrandPicker = ({ id, value, onChange }: BrandPickerProps) => {
  const [open, setOpen] = useState(false);
  // Opening the list shows every brand; it filters only once the admin types.
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);

  const brands = useAdminBrands();
  const addBrand = useAddBrand();
  const search = typing ? value.trim() : "";
  const term = useDebounced(search);
  const suggestions = useBrandSuggestions(term);

  const shopBrands = brands.data ?? [];
  const inShop = new Set(shopBrands.map((brand) => brand.slug));
  const searchKey = brandKey(search);
  const valueKey = brandKey(value);

  const options: Option[] = [
    ...shopBrands
      .filter((brand) => brand.slug.includes(searchKey))
      .map((brand) => ({ ...brand, key: brand.slug, group: "Vos marques" })),
    ...(suggestions.data ?? [])
      .filter((brand) => !inShop.has(brand.slug) && brand.slug.includes(searchKey))
      .map((brand) => ({ ...brand, key: brand.slug, group: "Autres marques de vos produits" })),
  ];
  const searchDone = search === term && suggestions.isSuccess && !suggestions.isPlaceholderData;
  if (searchKey.length >= 2 && searchDone && !options.some((option) => option.key === searchKey)) {
    options.push({ key: "new", name: search, group: "Nouvelle marque", isNew: true });
  }

  const close = () => {
    setOpen(false);
    setTyping(false);
    setActive(-1);
  };

  const addToShop = (name: string) =>
    addBrand.mutate(name, {
      onSuccess: () => toast.success(`${name} ajoutée à la section Marques`),
      onError: (error) =>
        toast.error(error instanceof ApiError ? error.message : "Ajout impossible. Réessayez."),
    });

  const choose = (option: Option) => {
    onChange(option.name);
    if (option.isNew) addToShop(option.name);
    close();
  };

  const move = (step: number) => {
    setOpen(true);
    if (options.length === 0) return;
    const next = (active + step + options.length) % options.length;
    setActive(active === -1 && step < 0 ? options.length - 1 : next);
    listRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && open) {
      // Enter picks a brand; it must not submit the product form.
      event.preventDefault();
      if (options[active]) choose(options[active]);
      else close();
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      close();
    }
  };

  return (
    <div>
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        <Input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
          autoComplete="off"
          maxLength={80}
          placeholder="Choisir ou créer une marque"
          value={value}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            onChange(event.target.value);
            setTyping(true);
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={handleKeyDown}
          className="pr-16"
        />
        <div className="absolute inset-y-0 right-3 flex items-center gap-2 text-muted-foreground">
          {value && (
            <button
              type="button"
              aria-label="Effacer la marque"
              onClick={() => {
                onChange("");
                close();
              }}
              className="rounded p-0.5 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <ChevronDown aria-hidden className="pointer-events-none h-4 w-4 opacity-50" />
        </div>

        {open && (
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label="Marques"
            // Keeps the focus in the field while clicking or scrolling the list.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
          >
            {options.map((option, index) => (
              <li key={option.key} role="presentation">
                {option.group !== options[index - 1]?.group && (
                  <p className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                    {option.group}
                  </p>
                )}
                <div
                  id={`${id}-option-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={option.key === valueKey}
                  onClick={() => choose(option)}
                  onMouseMove={() => setActive(index)}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-sm",
                    index === active && "bg-accent text-accent-foreground"
                  )}
                >
                  {option.isNew ? (
                    <>
                      <Plus className="h-4 w-4 shrink-0" />
                      <span className="min-w-0 break-words">Créer la marque « {option.name} »</span>
                    </>
                  ) : (
                    <>
                      <Check
                        className={cn(
                          "h-4 w-4 shrink-0",
                          option.key !== valueKey && "invisible"
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate">{option.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {option.products}
                      </span>
                    </>
                  )}
                </div>
              </li>
            ))}
            {options.length === 0 && (
              <li className="px-2 py-3 text-sm text-muted-foreground">
                {brands.isError || suggestions.isError
                  ? "Impossible de charger les marques."
                  : "Recherche des marques..."}
              </li>
            )}
          </ul>
        )}
      </div>

      {!open && valueKey && brands.isSuccess && !inShop.has(valueKey) && (
        <p className="mt-1.5 text-xs text-muted-foreground">
          Cette marque n'est pas dans la section Marques.{" "}
          <button
            type="button"
            onClick={() => addToShop(value.trim())}
            disabled={addBrand.isPending}
            className="font-medium text-primary underline underline-offset-2"
          >
            L'ajouter
          </button>
        </p>
      )}
    </div>
  );
};

export default BrandPicker;
