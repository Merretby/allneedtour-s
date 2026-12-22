import { useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ApiError } from "@/lib/api/client";
import type { Brand } from "@/lib/api/endpoints";
import {
  useAddBrand,
  useAdminBrands,
  useBrandSuggestions,
  useDeleteBrand,
  useUpdateBrand,
} from "@/lib/api/hooks";
import { resolveImageUrl } from "@/lib/format";
import { useDebounced } from "@/lib/useDebounced";
import { cn } from "@/lib/utils";

const countLabel = (count: number) =>
  count === 0 ? "Aucun produit visible" : `${count} produit${count > 1 ? "s" : ""}`;

const errorText = (error: unknown) =>
  error instanceof ApiError ? error.message : "Action impossible. Réessayez.";

/** One brand of the list: show or hide it, rename it, delete it. */
const BrandRow = ({ brand }: { brand: Brand }) => {
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();
  const [draft, setDraft] = useState<string | null>(null);
  const busy = updateBrand.isPending || deleteBrand.isPending;

  const rename = (event: FormEvent) => {
    event.preventDefault();
    const name = draft?.trim() ?? "";
    if (name === brand.name) {
      setDraft(null);
      return;
    }
    updateBrand.mutate(
      { id: brand.id, name },
      {
        onSuccess: () => {
          setDraft(null);
          toast.success(`Marque renommée : ${name}`);
        },
        onError: (error) => toast.error(errorText(error)),
      }
    );
  };

  const setVisible = (visible: boolean) =>
    updateBrand.mutate(
      { id: brand.id, visible },
      {
        onSuccess: () =>
          toast.success(
            visible ? `${brand.name} est affichée` : `${brand.name} est cachée aux clients`
          ),
        onError: (error) => toast.error(errorText(error)),
      }
    );

  const remove = () => {
    if (
      !window.confirm(
        `Supprimer la marque ${brand.name} ?\nSes produits restent dans la boutique. Pour la cacher seulement, utilisez l'interrupteur.`
      )
    )
      return;
    deleteBrand.mutate(brand.id, {
      onSuccess: () => toast.success(`${brand.name} supprimée des marques`),
      onError: (error) => toast.error(errorText(error)),
    });
  };

  if (draft !== null) {
    return (
      <li className="py-2.5">
        <form onSubmit={rename} className="flex items-center gap-2">
          <Input
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setDraft(null)}
            maxLength={80}
            autoComplete="off"
            aria-label={`Nouveau nom de ${brand.name}`}
            className="min-w-0 flex-1"
          />
          <Button
            type="submit"
            size="icon"
            disabled={draft.trim().length < 2 || busy}
            aria-label="Enregistrer le nom"
          >
            <Check className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => setDraft(null)}
            disabled={busy}
            aria-label="Annuler"
          >
            <X className="h-4 w-4" />
          </Button>
        </form>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Le nom change aussi sur les produits de la marque.
        </p>
      </li>
    );
  }

  const inShop = brand.visible && brand.products > 0;
  return (
    <li className="flex items-center gap-2 py-2.5 sm:gap-3">
      <img
        src={resolveImageUrl(brand.cover, 200)}
        alt=""
        loading="lazy"
        className={cn(
          "h-10 w-10 shrink-0 rounded-md border bg-white object-contain",
          !brand.visible && "opacity-50"
        )}
      />
      <div className="min-w-0 flex-1">
        {inShop ? (
          <Link
            to={`/marques/${brand.slug}`}
            className="block truncate font-medium underline-offset-4 hover:underline"
          >
            {brand.name}
          </Link>
        ) : (
          <p className={cn("truncate font-medium", !brand.visible && "text-muted-foreground")}>
            {brand.name}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          {countLabel(brand.products)}
          {!brand.visible
            ? " · cachée aux clients"
            : brand.products === 0 && " · s'affichera avec son premier produit"}
        </p>
      </div>
      <Switch
        checked={brand.visible}
        onCheckedChange={setVisible}
        disabled={busy}
        aria-label={`Afficher ${brand.name} dans la boutique`}
      />
      <Button
        size="icon"
        variant="outline"
        className="shrink-0"
        onClick={() => setDraft(brand.name)}
        disabled={busy}
        aria-label={`Renommer ${brand.name}`}
      >
        <Pencil className="h-4 w-4" />
      </Button>
      <Button
        size="icon"
        variant="outline"
        className="shrink-0"
        onClick={remove}
        disabled={busy}
        aria-label={`Supprimer ${brand.name}`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </li>
  );
};

/** Admin chooses the brands shown in the shop's "Marques" section. */
const BrandsPanel = () => {
  const brands = useAdminBrands();
  const addBrand = useAddBrand();
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const suggestions = useBrandSuggestions(useDebounced(search.trim()));

  const list = brands.data ?? [];
  const shownCount = list.filter((brand) => brand.visible && brand.products > 0).length;
  const added = new Set(list.map((brand) => brand.slug));

  const add = (name: string, onAdded?: () => void) =>
    addBrand.mutate(name, {
      onSuccess: () => {
        toast.success(`${name} ajoutée aux marques`);
        onAdded?.();
      },
      onError: (error) => toast.error(errorText(error)),
    });

  const createBrand = (event: FormEvent) => {
    event.preventDefault();
    add(newName.trim(), () => setNewName(""));
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Vos marques ({list.length})</CardTitle>
          <CardDescription>
            {brands.isSuccess && (
              <>
                {shownCount} affichée{shownCount > 1 ? "s" : ""} dans la boutique.{" "}
              </>
            )}
            Désactivez une marque pour la cacher aux clients sans la supprimer.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {brands.isLoading ? (
            <p className="py-8 text-center text-muted-foreground">Chargement des marques...</p>
          ) : brands.isError ? (
            <p className="py-8 text-center text-destructive">Impossible de charger les marques.</p>
          ) : list.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              Aucune marque. Ajoutez-en une depuis la liste des marques de vos produits.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {list.map((brand) => (
                <BrandRow key={brand.id} brand={brand} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Nouvelle marque</CardTitle>
            <CardDescription>
              Créez une marque, puis choisissez-la dans vos produits. Elle s'affiche dans la boutique
              dès qu'elle a un produit avec photo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={createBrand} className="flex items-end gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <Label htmlFor="new-brand">Nom de la marque</Label>
                <Input
                  id="new-brand"
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  maxLength={80}
                  autoComplete="off"
                />
              </div>
              <Button type="submit" disabled={newName.trim().length < 2 || addBrand.isPending}>
                <Plus className="mr-1 h-4 w-4" />
                Créer
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Marques de vos produits</CardTitle>
            <CardDescription>
              Ajoutez une marque déjà présente : tous ses produits rejoignent sa collection.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search
                aria-hidden
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                maxLength={80}
                placeholder="Rechercher une marque, ex. CeraVe"
                aria-label="Rechercher une marque à ajouter"
                className="pl-9"
              />
            </div>

            {suggestions.isError ? (
              <p className="py-6 text-center text-destructive">Recherche impossible.</p>
            ) : suggestions.data?.length === 0 ? (
              <p className="py-6 text-center text-muted-foreground">
                Aucun produit n'a cette marque. Créez-la avec « Nouvelle marque ».
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {(suggestions.data ?? []).map((brand) => (
                  <li key={brand.slug} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{brand.name}</p>
                      <p className="text-xs text-muted-foreground">{countLabel(brand.products)}</p>
                    </div>
                    {added.has(brand.slug) ? (
                      <span className="px-3 text-sm text-muted-foreground">Ajoutée</span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => add(brand.name)}
                        disabled={addBrand.isPending}
                      >
                        <Plus className="mr-1 h-4 w-4" />
                        Ajouter
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BrandsPanel;
