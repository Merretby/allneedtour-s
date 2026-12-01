import type { ManagedCategory } from "@/lib/category-management";

interface CategoryTreeProps {
  categories: ManagedCategory[];
  onNavigate: (path: string) => void;
}

const categoryPath = (slug: string, ...names: string[]) =>
  `/category/${slug}?category=${encodeURIComponent(names.join("/"))}`;

const CategoryTree = ({ categories, onNavigate }: CategoryTreeProps) => (
  <>
    {categories.map((category) => (
      <div key={category.slug}>
        <button
          onClick={() => onNavigate(categoryPath(category.slug, category.name))}
          className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-secondary hover:text-primary max-md:py-3 max-md:text-base"
        >
          {category.name}
        </button>
        <div className="ml-3 space-y-1 border-l border-border pl-3">
          {category.subcategories.map((sub) => (
            <div key={sub.name}>
              <button
                onClick={() =>
                  onNavigate(categoryPath(category.slug, category.name, sub.name))
                }
                className="block w-full rounded px-2 py-1 text-left text-xs text-muted-foreground hover:bg-secondary hover:text-primary max-md:py-2.5 max-md:text-sm"
              >
                {sub.name}
              </button>
              {sub.items.map((item) => (
                <button
                  key={item}
                  onClick={() =>
                    onNavigate(
                      categoryPath(category.slug, category.name, sub.name, item)
                    )
                  }
                  className="ml-2 block w-[calc(100%-0.5rem)] rounded px-2 py-1 text-left text-[11px] text-muted-foreground hover:text-primary max-md:py-2.5 max-md:text-[13px]"
                >
                  {item}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    ))}
  </>
);

export default CategoryTree;
