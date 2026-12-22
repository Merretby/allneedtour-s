import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Tag } from "lucide-react";
import CategoryTree from "@/components/CategoryTree";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useBlackFriday } from "@/lib/api/hooks";
import { useVisibleCategories } from "@/lib/navigation-categories";

const MobileMenu = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { data: blackFriday } = useBlackFriday();
  const categories = useVisibleCategories();

  const goTo = (path: string) => {
    setOpen(false);
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          aria-label="Ouvrir le menu des catégories"
          className="-ml-2 flex h-11 w-11 flex-shrink-0 items-center justify-center gap-2 rounded-full transition-colors hover:bg-secondary md:ml-0 md:w-auto md:rounded-lg md:px-3 md:text-sm md:font-medium"
        >
          <Menu className="h-6 w-6 md:h-5 md:w-5" />
          <span className="hidden md:inline">Catégories</span>
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="z-[70] flex w-[85vw] max-w-sm flex-col gap-0 bg-card p-0 [&>button:last-child]:right-2 [&>button:last-child]:top-2 [&>button:last-child]:p-3"
      >
        <div className="border-b border-border px-5 py-4 pr-14">
          <SheetTitle>Catégories</SheetTitle>
          <SheetDescription className="sr-only">
            Parcourir toutes les catégories de produits
          </SheetDescription>
        </div>
        <nav
          aria-label="Catégories"
          className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-3 pb-8"
        >
          {blackFriday?.active && (
            <button
              onClick={() => goTo("/black-friday")}
              className="flex w-full items-center gap-2 rounded-lg bg-destructive px-3 py-3 text-left font-semibold text-destructive-foreground"
            >
              <Tag className="h-4 w-4" />
              Black Friday
            </button>
          )}
          <button
            onClick={() => goTo("/products")}
            className="w-full rounded-lg px-3 py-3 text-left font-semibold text-foreground hover:bg-secondary"
          >
            Tous les produits
          </button>
          <button
            onClick={() => goTo("/marques")}
            className="w-full rounded-lg px-3 py-3 text-left font-semibold text-foreground hover:bg-secondary"
          >
            Marques
          </button>
          <CategoryTree categories={categories} onNavigate={goTo} />
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
