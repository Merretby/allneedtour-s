import { useQuery } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/endpoints";
import { categoryFilter } from "@/lib/category-filters";
import { useManagedCategories, type ManagedCategory } from "@/lib/category-management";

const DEFAULT_CATEGORIES: ManagedCategory[] = [
  {
    name: "Bons Plans & Cadeaux",
    slug: "bons-plans",
    subcategories: [
      { name: "À -25%", items: [] },
      { name: "Petits prix", items: [] },
      { name: "Coffrets cadeaux", items: [] },
      { name: "Cartes-cadeaux", items: [] },
      { name: "Jeux concours", items: [] },
      { name: "Événements spéciaux", items: [] },
    ],
  },
  {
    name: "K-Beauty",
    slug: "k-beauty",
    subcategories: [
      { name: "Sérums coréens", items: [] },
      { name: "Masques tissu", items: [] },
      { name: "Routine coréenne", items: [] },
      { name: "Double nettoyage", items: [] },
      { name: "Essence", items: [] },
      { name: "CICA", items: [] },
      { name: "Marques K-Beauty", items: [] },
    ],
  },
  {
    name: "Skincare",
    slug: "skincare",
    subcategories: [
      { name: "Sérums", items: [] },
      { name: "Crèmes jour/nuit", items: [] },
      { name: "Contour des yeux", items: [] },
      { name: "Masques", items: ["Masques tissu", "Masques crème"] },
      { name: "Nettoyants", items: ["Démaquillants", "Nettoyants visage"] },
      { name: "Soins ciblés", items: ["Anti-âge", "Anti-imperfections", "Hydratation", "Pores", "Rougeurs", "Peaux sensibles"] },
      { name: "Solaire visage", items: ["Protection solaire", "Après-soleil", "Autobronzant"] },
      { name: "Mini/Voyage", items: [] },
      { name: "Par type de peau", items: ["Sèche", "Mixte", "Grasse", "Sensible", "Mature"] },
    ],
  },
  {
    name: "Capillaire",
    slug: "capillaire",
    subcategories: [
      { name: "Shampooing", items: [] },
      { name: "Après-shampooing", items: [] },
      { name: "Masques cheveux", items: [] },
      { name: "Soins sans rinçage", items: [] },
      { name: "Huile cheveux", items: [] },
      { name: "Coloration", items: [] },
      { name: "Shampooing sec", items: [] },
      { name: "Accessoires", items: ["Brosses", "Lisseur", "Boucleur", "Barrettes/Élastiques"] },
      { name: "Parapharmacie", items: ["Anti-chute", "Cuir chevelu", "Volume"] },
      { name: "Par type", items: ["Bouclés/Frisés", "Colorés", "Fins", "Secs/Abîmés", "Normaux"] },
    ],
  },
  {
    name: "Maquillage",
    slug: "maquillage",
    subcategories: [
      { name: "Teint", items: ["Fond de teint", "Correcteur", "Poudres", "BB/CC crème", "Palette teint"] },
      { name: "Yeux", items: ["Palettes yeux", "Mascara", "Eyeliner", "Crayon", "Faux-cils"] },
      { name: "Lèvres", items: ["Rouge à lèvres", "Gloss", "Baume lèvres", "Crayon lèvres"] },
      { name: "Sourcils", items: ["Crayon/Poudre", "Gel/Mascara", "Kit sourcils"] },
      { name: "Ongles", items: ["Vernis", "Accessoires"] },
      { name: "Mini formats", items: [] },
      { name: "Coffrets", items: [] },
      { name: "Clean Beauty", items: [] },
      { name: "Par effet", items: ["Matifiant", "Glow", "Naturel", "Haute pigmentation"] },
    ],
  },
  {
    name: "Parfums",
    slug: "parfums",
    subcategories: [
      { name: "Parfums Femme", items: ["Eau de parfum", "Eau de toilette", "Parfum solide"] },
      { name: "Parfums Homme", items: ["Eau de parfum", "Eau de toilette", "Parfum solide"] },
      { name: "Mixte/Unisexe", items: [] },
      { name: "Miniatures", items: [] },
      { name: "Coffrets", items: [] },
      { name: "Brume parfumée", items: [] },
      { name: "Parfum cheveux", items: [] },
      { name: "Notes olfactives", items: ["Vanillé", "Musqué", "Boisé", "Floral", "Sucré"] },
      { name: "Services", items: ["Gravure personnalisée", "Recyclage/Recharge"] },
    ],
  },
  {
    name: "Santé & Bien-être",
    slug: "sante-bien-etre",
    subcategories: [
      { name: "Dermatologie", items: ["Crèmes", "Peaux sensibles"] },
      { name: "Compléments", items: [] },
      { name: "Hygiène", items: ["Capillaire", "Corps", "Bucco-dentaire"] },
      { name: "Maman & Bébé", items: [] },
      { name: "Solaires", items: [] },
      { name: "Par besoin", items: ["Peaux atopiques", "Anti-rougeurs", "Cicatrisation", "Vergetures"] },
    ],
  },
  {
    name: "Corps & Bain",
    slug: "corps-bain",
    subcategories: [
      { name: "Soins du corps", items: ["Laits", "Crèmes hydratantes", "Huile nourrissante"] },
      { name: "Gommage & Peeling", items: [] },
      { name: "Mains & Pieds", items: [] },
      { name: "Solaire corps", items: ["Protection", "Après-soleil", "Autobronzant"] },
      { name: "Bain & Douche", items: ["Gel douche", "Savon solide", "Huile de bain", "Sel de bain"] },
      { name: "Bien-être", items: ["Dépollution", "Jambes lourdes", "Accessoires"] },
    ],
  },
  {
    name: "Hygiène & Bébé",
    slug: "hygiene-bebe",
    subcategories: [
      { name: "Hygiène visage", items: ["Démaquillants et nettoyants"] },
      { name: "Hygiène bucco-dentaire", items: ["Dentifrices", "Brosses à dents"] },
      { name: "Hygiène intime", items: [] },
      { name: "Bébé", items: ["Changes bébé", "Biberons", "Sucettes"] },
    ],
  },
  {
    name: "Santé & Nutrition",
    slug: "sante-nutrition",
    subcategories: [
      { name: "Compléments alimentaires", items: ["Vitamines et formes"] },
      { name: "Énergie et immunité", items: ["Énergie et hydratation", "Défenses immunitaires"] },
      { name: "Digestion et sommeil", items: ["Transit digestion et élimination", "Sommeil et détente"] },
      { name: "Huiles essentielles", items: [] },
    ],
  },
  {
    name: "Sport & Fitness",
    slug: "sport-fitness",
    subcategories: [
      { name: "Protéines", items: ["Compléments sportifs"] },
      { name: "Nutrition sportive", items: ["Barres & encas sportifs"] },
      { name: "Énergie & hydratation", items: [] },
      { name: "Récupération", items: [] },
    ],
  },
  {
    name: "Bio & Maison",
    slug: "bio-maison",
    subcategories: [
      { name: "Cosmétiques bio", items: ["Produits bio visage et corps"] },
      { name: "Hygiène bio", items: ["Produits hygiène bio"] },
      { name: "Alimentation bio", items: ["Alimentation bio et naturel"] },
      { name: "Maison", items: ["Hygiène maison", "Entretien de la maison"] },
    ],
  },
  {
    name: "Nouveautés & Tendances",
    slug: "nouveautes",
    subcategories: [
      { name: "Nouveautés marques", items: [] },
      { name: "Tendances Instagram", items: [] },
      { name: "Tendances TikTok", items: [] },
      { name: "Testé en vidéo", items: [] },
      { name: "Influenceurs", items: [] },
      { name: "Viral", items: [] },
    ],
  },
  {
    name: "Marques",
    slug: "marques",
    subcategories: [
      { name: "Toutes les marques", items: [] },
      { name: "Uniquement chez nous", items: [] },
      { name: "Par popularité", items: [] },
      { name: "Nouveautés", items: [] },
    ],
  },
];

/** Categories shown in the desktop sidebar and the mobile menu. */
const AVAILABILITY_STORAGE_KEY = "navigation-category-availability";

function readStoredAvailability(): Record<string, boolean> | undefined {
  try {
    const raw = window.localStorage.getItem(AVAILABILITY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : undefined;
  } catch {
    return undefined;
  }
}

export function useVisibleCategories(): ManagedCategory[] {
  const { categories: managedCategories } = useManagedCategories(DEFAULT_CATEGORIES);
  const groups: Record<string, string[]> = {};
  for (const category of managedCategories) {
    const filters = categoryFilter[category.slug];
    if (filters && filters.length > 0) groups[category.slug] = filters;
  }

  // One request for every category (instead of one each), reused for 10 minutes
  // and remembered between visits so the menu shows up straight away.
  const { data: availability } = useQuery({
    queryKey: ["navigation-category-availability", groups],
    queryFn: async () => {
      const result = await productsApi.categoryAvailability(groups);
      try {
        window.localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(result));
      } catch {
        // Storage full or disabled: the menu still works, just without the shortcut.
      }
      return result;
    },
    placeholderData: readStoredAvailability,
    staleTime: 10 * 60_000,
  });

  return managedCategories.filter((category) => {
    const filters = categoryFilter[category.slug];
    if (!filters) return true;
    if (filters.length === 0) return false;
    return availability?.[category.slug] ?? true;
  });
}
