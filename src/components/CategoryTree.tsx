import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { ManagedCategory } from "@/lib/category-management";
import { cn } from "@/lib/utils";

interface CategoryTreeProps {
  categories: ManagedCategory[];
  onNavigate: (path: string) => void;
}

const categoryPath = (slug: string, ...names: string[]) =>
  `/category/${slug}?category=${encodeURIComponent(names.join("/"))}`;

/** Current category trail from the URL, e.g. ["Skincare", "Masques", "Masques tissu"]. */
const useActiveTrail = () => {
  const { search } = useLocation();
  const raw = new URLSearchParams(search).get("category");
  return raw ? raw.split("/") : [];
};

const Chevron = ({ open }: { open: boolean }) => (
  <ChevronRight
    aria-hidden
    className={cn(
      "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
      open && "rotate-90"
    )}
  />
);

const CategoryTree = ({ categories, onNavigate }: CategoryTreeProps) => {
  const trail = useActiveTrail();
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    () => new Set(trail[0] ? [trail[0]] : [])
  );
  const [openSubs, setOpenSubs] = useState<Set<string>>(
    () => new Set(trail[1] ? [`${trail[0]}/${trail[1]}`] : [])
  );

  // Keep the active branch expanded when navigating.
  const [activeCategory, activeSub] = trail;
  useEffect(() => {
    if (activeCategory) setOpenCategories((s) => new Set(s).add(activeCategory));
    if (activeCategory && activeSub)
      setOpenSubs((s) => new Set(s).add(`${activeCategory}/${activeSub}`));
  }, [activeCategory, activeSub]);

  const toggle = (setter: typeof setOpenCategories, key: string) =>
    setter((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const isActive = (...names: string[]) =>
    names.length === trail.length && names.every((n, i) => trail[i] === n);

  return (
    <ul className="space-y-0.5">
      {categories.map((category) => {
        const open = openCategories.has(category.name);
        const hasChildren = category.subcategories.length > 0;
        const inTrail = trail[0] === category.name;

        return (
          <li key={category.slug}>
            <div
              className={cn(
                "group flex items-center rounded-lg transition-colors hover:bg-accent/60",
                isActive(category.name) && "bg-accent text-accent-foreground shadow-[inset_3px_0_0_hsl(var(--brand-gold))]"
              )}
            >
              <button
                onClick={() => onNavigate(categoryPath(category.slug, category.name))}
                className={cn(
                  "flex-1 px-3 py-2 text-left text-sm font-medium text-foreground max-md:py-3 max-md:text-base",
                  inTrail && "text-primary"
                )}
              >
                {category.name}
              </button>
              {hasChildren && (
                <button
                  onClick={() => toggle(setOpenCategories, category.name)}
                  aria-expanded={open}
                  aria-label={`${open ? "Replier" : "Déplier"} ${category.name}`}
                  className="mr-1 rounded-md p-1.5 hover:bg-background"
                >
                  <Chevron open={open} />
                </button>
              )}
            </div>

            {hasChildren && open && (
              <ul className="mb-2 mt-0.5 space-y-0.5 pl-3">
                {category.subcategories.map((sub) => {
                  const subKey = `${category.name}/${sub.name}`;
                  const subOpen = openSubs.has(subKey);
                  const hasItems = sub.items.length > 0;
                  const subActive = isActive(category.name, sub.name);

                  return (
                    <li key={sub.name}>
                      <div
                        className={cn(
                          "flex items-center rounded-md transition-colors hover:bg-accent/60",
                          subActive && "bg-accent/70 text-accent-foreground"
                        )}
                      >
                        <button
                          onClick={() =>
                            onNavigate(categoryPath(category.slug, category.name, sub.name))
                          }
                          className={cn(
                            "flex-1 px-3 py-1.5 text-left text-sm text-muted-foreground hover:text-foreground max-md:py-2.5",
                            subActive && "font-medium text-primary"
                          )}
                        >
                          {sub.name}
                        </button>
                        {hasItems && (
                          <button
                            onClick={() => toggle(setOpenSubs, subKey)}
                            aria-expanded={subOpen}
                            aria-label={`${subOpen ? "Replier" : "Déplier"} ${sub.name}`}
                            className="mr-1 rounded-md p-1 hover:bg-background"
                          >
                            <Chevron open={subOpen} />
                          </button>
                        )}
                      </div>

                      {hasItems && subOpen && (
                        <ul className="my-0.5 ml-4 space-y-0.5 border-l border-border pl-2">
                          {sub.items.map((item) => {
                            const itemActive = isActive(category.name, sub.name, item);
                            return (
                              <li key={item}>
                                <button
                                  onClick={() =>
                                    onNavigate(
                                      categoryPath(category.slug, category.name, sub.name, item)
                                    )
                                  }
                                  className={cn(
                                    "block w-full rounded-md px-3 py-1.5 text-left text-[13px] text-muted-foreground transition-colors hover:bg-accent/60 hover:text-accent-foreground max-md:py-2.5 max-md:text-sm",
                                    itemActive && "bg-accent font-medium text-accent-foreground"
                                  )}
                                >
                                  {item}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default CategoryTree;
