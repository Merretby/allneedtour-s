import { useState } from "react";
import { Check, EyeOff, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminReviews, useDeleteReview, useModerateReview } from "@/lib/api/hooks";
import type { AdminReview } from "@/lib/api/endpoints";
import { TONE } from "@/lib/status-styles";

type Filter = "pending" | "approved" | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "pending", label: "En attente" },
  { value: "approved", label: "Publiés" },
  { value: "all", label: "Tous" },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** Admin approves, hides or deletes the customer reviews shown in "Avis clients". */
const ReviewsPanel = ({ enabled = true }: { enabled?: boolean }) => {
  const reviews = useAdminReviews({ enabled });
  const moderate = useModerateReview();
  const remove = useDeleteReview();
  const [filter, setFilter] = useState<Filter>("pending");

  const all = reviews.data ?? [];
  const pendingCount = all.filter((review) => !review.approved).length;
  const shown = all.filter((review) =>
    filter === "all" ? true : filter === "approved" ? review.approved : !review.approved
  );

  const setApproved = (review: AdminReview, approved: boolean) => {
    moderate.mutate(
      { id: review.id, approved },
      {
        onSuccess: () => toast.success(approved ? "Avis publié sur la page d'accueil" : "Avis masqué"),
        onError: () => toast.error("Action impossible. Réessayez."),
      }
    );
  };

  const handleDelete = (review: AdminReview) => {
    if (!window.confirm(`Supprimer définitivement l'avis de ${review.author} ?`)) return;
    remove.mutate(review.id, {
      onSuccess: () => toast.success("Avis supprimé"),
      onError: () => toast.error("Suppression impossible. Réessayez."),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Avis clients</CardTitle>
        <CardDescription>
          Les avis des clients s'affichent sur la page d'accueil seulement après votre validation.
          Un client qui modifie son avis le renvoie en attente.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer les avis">
          {FILTERS.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={filter === item.value ? "default" : "outline"}
              onClick={() => setFilter(item.value)}
              role="tab"
              aria-selected={filter === item.value}
            >
              {item.label}
              {item.value === "pending" && pendingCount > 0 && (
                <span className="ml-1.5 rounded-full bg-highlight px-1.5 text-xs text-highlight-foreground">
                  {pendingCount}
                </span>
              )}
            </Button>
          ))}
        </div>

        {reviews.isLoading ? (
          <p className="py-8 text-center text-muted-foreground">Chargement des avis...</p>
        ) : reviews.isError ? (
          <p className="py-8 text-center text-destructive">Impossible de charger les avis.</p>
        ) : shown.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">
            {filter === "pending" ? "Aucun avis en attente." : "Aucun avis."}
          </p>
        ) : (
          <ul className="space-y-3">
            {shown.map((review) => (
              <li
                key={review.id}
                className="flex flex-col gap-3 rounded-lg border border-border p-4 md:flex-row md:items-start md:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex gap-0.5" aria-label={`${review.rating} sur 5`}>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                          key={value}
                          className={`h-4 w-4 ${
                            value <= review.rating
                              ? "fill-highlight text-highlight"
                              : "fill-muted text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        review.approved ? TONE.success : TONE.warning
                      }`}
                    >
                      {review.approved ? "Publié" : "En attente"}
                    </span>
                  </div>
                  <p className="whitespace-pre-line break-words text-foreground">{review.comment}</p>
                  <p className="text-xs text-muted-foreground">
                    Affiché comme <strong>{review.author}</strong>
                    {review.user_name ? ` · ${review.user_name}` : ""}
                    {review.user_email ? ` · ${review.user_email}` : ""} · {formatDate(review.updated_at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {review.approved ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setApproved(review, false)}
                      disabled={moderate.isPending}
                    >
                      <EyeOff className="mr-1.5 h-4 w-4" />
                      Masquer
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => setApproved(review, true)} disabled={moderate.isPending}>
                      <Check className="mr-1.5 h-4 w-4" />
                      Publier
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(review)}
                    disabled={remove.isPending}
                    aria-label={`Supprimer l'avis de ${review.author}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default ReviewsPanel;
