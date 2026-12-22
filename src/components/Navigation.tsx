import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Tag } from "lucide-react";
import CategoryTree from "@/components/CategoryTree";
import { useBlackFriday } from "@/lib/api/hooks";
import { useVisibleCategories } from "@/lib/navigation-categories";

const Navigation = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data: blackFriday } = useBlackFriday();
  const visibleCategories = useVisibleCategories();

  return (
    <nav
      data-site-sidebar
      className="site-sidebar border-b border-border bg-card md:hidden"
    >
      <div>
        <div className="flex gap-2 overflow-x-auto p-3 md:block md:space-y-1 md:overflow-visible md:p-4">
          {blackFriday?.active && (
            <button
              onClick={() => navigate("/black-friday")}
              className="inline-flex w-auto flex-shrink-0 items-center gap-2 rounded-lg bg-destructive px-3 py-2 text-left text-sm font-semibold text-destructive-foreground hover:bg-destructive/90 md:w-full"
            >
              <Tag className="h-4 w-4" />
              Black Friday
            </button>
          )}
          <button
            onClick={() => navigate("/products")}
            className={cn(
              "inline-flex w-auto flex-shrink-0 items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-secondary md:w-full",
              pathname === "/products" && "bg-accent text-accent-foreground"
            )}
          >
            Tous les produits
          </button>
          <button
            onClick={() => navigate("/marques")}
            className={cn(
              "inline-flex w-auto flex-shrink-0 items-center rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-secondary md:w-full",
              pathname.startsWith("/marques") && "bg-accent text-accent-foreground"
            )}
          >
            Marques
          </button>
          {/* Mobile: quick links; the full tree is in the header menu */}
          {visibleCategories.map((category) => (
            <button
              key={category.slug}
              onClick={() =>
                navigate(
                  `/category/${category.slug}?category=${encodeURIComponent(category.name)}`
                )
              }
              className="flex-shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-secondary hover:text-primary md:hidden"
            >
              {category.name}
            </button>
          ))}
          <div className="hidden md:mt-3 md:block md:border-t md:border-border md:pt-3">
            <CategoryTree categories={visibleCategories} onNavigate={navigate} />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
