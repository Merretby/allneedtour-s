import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useProducts, useRecommendations, useSetRecommendations } from "@/lib/api/hooks";
import type { HomeList } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import type { Product } from "@/lib/api/types";
import { formatPrice, resolveImageUrl } from "@/lib/format";

/** The home page lists the admin controls, with where and how each is shown. */
const LISTS: Record<
  HomeList,
  { label: string; title: string; description: string; empty: string; max: number; saved: string }
> = {
  recommended: {
    label: "Recommandations",
    title: "Produits recommandés",
    description: "Affichés dans « Nos recommandations beauté » sur la page d'accueil, dans cet ordre.",
    empty: "Aucun produit choisi. La page d'accueil affiche les derniers produits jusqu'à ce que vous en ajoutiez.",
    max: 24,
    saved: "Recommandations enregistrées",
  },
  bestsellers: {
    label: "Best-sellers",
    title: "Best-sellers",
    description:
      "Onglet « Best-sellers » de la page d'accueil. Les 3 premiers sont affichés (2 sur mobile) ; le 4e sert d'image de fond à la carte « Voir tout ».",
    empty: "Aucun produit choisi. La page d'accueil affiche les derniers produits jusqu'à ce que vous en ajoutiez.",
    max: 4,
    saved: "Best-sellers enregistrés",
  },
  deals: {
    label: "Bonnes affaires",
    title: "Bonnes affaires",
    description:
      "Onglet « Bonnes affaires » de la page d'accueil. Les 3 premiers sont affichés (2 sur mobile) ; le 4e sert d'image de fond à la carte « Voir tout ».",
    empty: "Aucun produit choisi. La page d'accueil affiche les derniers produits en promotion jusqu'à ce que vous en ajoutiez.",
    max: 4,
    saved: "Bonnes affaires enregistrées",
  },
};

const Thumb = ({ product }: { product: Product }) => (
  <img
    src={resolveImageUrl(product.image_url, 200)}
    alt=""
    onError={(event) => {
      event.currentTarget.onerror = null;
      event.currentTarget.src = "/placeholder.svg";
    }}
    className="h-12 w-12 shrink-0 rounded-md border border-border bg-card object-contain"
  />
);

/** Admin picks and orders the products of the home page lists. */
const RecommendationsPanel = () => {
  const [list, setList] = useState<HomeList>("recommended");
  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Liste de la page d'accueil"
        className="inline-flex flex-wrap rounded-full border border-border bg-card p-1"
      >
        {(Object.keys(LISTS) as HomeList[]).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={list === value}
            onClick={() => setList(value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              list === value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {LISTS[value].label}
          </button>
        ))}
      </div>
      {/* The key gives each list its own unsaved state. */}
      <ListEditor key={list} list={list} />
    </div>
  );
};

const ListEditor = ({ list }: { list: HomeList }) => {
  const config = LISTS[list];
  const MAX_PICKS = config.max;
  const recommendations = useRecommendations(list);
  const saveRecommendations = useSetRecommendations(list);
  const [picks, setPicks] = useState<Product[]>([]);
  const [dirty, setDirty] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (recommendations.data && !dirty) setPicks(recommendations.data);
  }, [recommendations.data, dirty]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const results = useProducts({ search: search || undefined, limit: 8 });
  const pickedIds = new Set(picks.map((product) => product.id));

  const update = (next: Product[]) => {
    setPicks(next);
    setDirty(true);
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= picks.length) return;
    const next = [...picks];
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  };

  const save = async () => {
    try {
      const saved = await saveRecommendations.mutateAsync(picks.map((product) => product.id));
      setPicks(saved);
      setDirty(false);
      toast.success(config.saved);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Impossible d'enregistrer cette liste"
      );
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{config.title}</CardTitle>
          <CardDescription>{config.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {recommendations.isLoading ? (
            <p className="text-sm text-muted-foreground">Chargement…</p>
          ) : recommendations.isError ? (
            <p className="text-sm text-destructive">
              Impossible de charger cette liste.
            </p>
          ) : picks.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              {config.empty}
            </p>
          ) : (
            <ol className="divide-y divide-border rounded-lg border border-border">
              {picks.map((product, index) => (
                <li key={product.id} className="flex items-center gap-3 p-2.5">
                  <span className="w-5 text-center text-sm text-muted-foreground">{index + 1}</span>
                  <Thumb product={product} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPrice(product.price)}
                      {product.stock <= 0 && (
                        <span className="ml-2 text-destructive">· Rupture de stock</span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      aria-label={`Monter ${product.name}`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      disabled={index === picks.length - 1}
                      onClick={() => move(index, 1)}
                      aria-label={`Descendre ${product.name}`}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => update(picks.filter((item) => item.id !== product.id))}
                      aria-label={`Retirer ${product.name}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">
              {picks.length} / {MAX_PICKS} produits
              {dirty && <span className="ml-2 text-brand-gold-text">· Modifications non enregistrées</span>}
            </p>
            <div className="flex gap-2">
              {dirty && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setDirty(false);
                    setPicks(recommendations.data ?? []);
                  }}
                >
                  Annuler
                </Button>
              )}
              <Button onClick={save} disabled={!dirty || saveRecommendations.isPending}>
                {saveRecommendations.isPending ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ajouter un produit</CardTitle>
          <CardDescription>Cherchez par nom ou par marque.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Ex. sérum, Huda Beauty…"
              aria-label="Rechercher un produit à recommander"
              className="pl-9"
            />
          </div>

          {results.isLoading ? (
            <p className="text-sm text-muted-foreground">Recherche…</p>
          ) : (results.data?.data ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun produit trouvé.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {(results.data?.data ?? []).map((product) => {
                const picked = pickedIds.has(product.id);
                return (
                  <li key={product.id} className="flex items-center gap-3 p-2.5">
                    <Thumb product={product} />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {product.brand ? `${product.brand} · ` : ""}
                        {formatPrice(product.price)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={picked ? "ghost" : "outline"}
                      disabled={picked || picks.length >= MAX_PICKS}
                      onClick={() => update([...picks, product])}
                      className="shrink-0 gap-1"
                    >
                      {picked ? (
                        "Ajouté"
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          Ajouter
                        </>
                      )}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RecommendationsPanel;
