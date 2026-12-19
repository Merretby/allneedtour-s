import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useMyReview, useReviews, useSaveReview } from "@/lib/api/hooks";
import { ApiError } from "@/lib/api/client";
import { ZelligeOrnament } from "@/components/brand/Zellige";
import { TONE } from "@/lib/status-styles";

const AUTO_ADVANCE_MS = 6000;
const MIN_LENGTH = 10;
const MAX_LENGTH = 600;

const Stars = ({ rating, className = "h-5 w-5" }: { rating: number; className?: string }) => (
  <div className="flex gap-1" role="img" aria-label={`${rating} sur 5`}>
    {[1, 2, 3, 4, 5].map((value) => (
      <Star
        key={value}
        className={`${className} ${
          value <= rating ? "fill-highlight text-highlight" : "fill-muted text-muted-foreground/30"
        }`}
      />
    ))}
  </div>
);

const initials = (author: string) =>
  author
    .replace(/\./g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

/** The customer's own review: write it, or edit it (which sends it back for approval). */
const ReviewForm = ({ onDone }: { onDone: () => void }) => {
  const myReview = useMyReview();
  const saveReview = useSaveReview();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (myReview.data) {
      setRating(myReview.data.rating);
      setComment(myReview.data.comment);
    }
  }, [myReview.data]);

  const trimmed = comment.trim();
  const canSubmit = rating > 0 && trimmed.length >= MIN_LENGTH && !saveReview.isPending;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    saveReview.mutate(
      { rating, comment: trimmed },
      {
        onSuccess: () => {
          toast.success("Merci pour votre avis ! Il sera publié après validation.");
          onDone();
        },
        onError: (error) => {
          toast.error(
            error instanceof ApiError && error.status === 429
              ? "Trop de tentatives, réessayez dans quelques minutes."
              : "Impossible d'enregistrer votre avis. Réessayez."
          );
        },
      }
    );
  };

  const shown = hover || rating;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-8 max-w-xl space-y-4 rounded-2xl border border-border bg-card p-5 text-left md:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-foreground">
          {myReview.data ? "Modifier votre avis" : "Votre avis"}
        </h3>
        {myReview.data && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              myReview.data.approved ? TONE.success : TONE.warning
            }`}
          >
            {myReview.data.approved ? "Publié" : "En attente de validation"}
          </span>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">Votre note</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHover(value)}
              aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
              aria-pressed={rating === value}
              className="rounded p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Star
                className={`h-8 w-8 transition-colors ${
                  value <= shown
                    ? "fill-highlight text-highlight"
                    : "fill-transparent text-muted-foreground/40"
                }`}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="review-comment" className="mb-2 block text-sm font-medium text-foreground">
          Votre commentaire
        </label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value.slice(0, MAX_LENGTH))}
          placeholder="Qu'avez-vous pensé de nos produits, de nos conseils, de la livraison ?"
          rows={4}
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {trimmed.length < MIN_LENGTH
            ? `Encore ${MIN_LENGTH - trimmed.length} caractère${MIN_LENGTH - trimmed.length > 1 ? "s" : ""} minimum`
            : `${comment.length}/${MAX_LENGTH}`}
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        Seuls votre prénom et l'initiale de votre nom seront affichés. Votre avis est publié après
        validation par notre équipe{myReview.data ? " ; le modifier le renvoie en validation" : ""}.
      </p>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit" disabled={!canSubmit}>
          {saveReview.isPending ? "Envoi..." : myReview.data ? "Mettre à jour" : "Publier mon avis"}
        </Button>
      </div>
    </form>
  );
};

/** "Avis clients" on the home page: approved reviews from real customers. */
const CustomerReviews = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { data: reviews = [], isLoading } = useReviews();
  const myReview = useMyReview();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const count = reviews.length;
  const index = count > 0 ? current % count : 0;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setCurrent((prev) => (prev + 1) % count), AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  // Back from the login page (/#avis): scroll here and open the form.
  useEffect(() => {
    if (location.hash !== "#avis" || isLoading) return;
    document.getElementById("avis")?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (isAuthenticated) setFormOpen(true);
  }, [location.hash, isLoading, isAuthenticated]);

  const average = count > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / count : 0;

  const handleAdd = () => {
    if (!isAuthenticated) {
      toast("Connectez-vous pour laisser un avis.");
      navigate("/auth", { state: { from: "/#avis" } });
      return;
    }
    setFormOpen((open) => !open);
  };

  return (
    <section id="avis" className="scroll-mt-24 bg-secondary py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-heading font-bold text-foreground md:text-4xl">Avis clients</h2>
          <ZelligeOrnament className="mt-3" />
          {count > 0 && (
            <div className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Stars rating={Math.round(average)} className="h-4 w-4" />
              <span>
                {average.toFixed(1).replace(".", ",")}/5 · {count} avis
              </span>
            </div>
          )}
        </div>

        <div className="mx-auto max-w-3xl">
          {isLoading ? (
            <div className="h-64 animate-pulse rounded-3xl bg-card/70" />
          ) : count === 0 ? (
            <div className="rounded-3xl border border-border bg-card px-6 py-10 text-center">
              <div className="flex justify-center">
                <Stars rating={0} className="h-6 w-6" />
              </div>
              <p className="mt-4 text-lg font-semibold text-foreground">Aucun avis pour le moment</p>
              <p className="mt-1 text-muted-foreground">
                Vous êtes passé(e) chez nous ? Soyez le premier à partager votre expérience.
              </p>
            </div>
          ) : (
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              <div className="overflow-hidden rounded-3xl">
                <div
                  className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none"
                  style={{ transform: `translateX(-${index * 100}%)` }}
                  aria-live="polite"
                >
                  {reviews.map((review, i) => (
                    <figure
                      key={review.id}
                      aria-hidden={i !== index}
                      className="flex w-full flex-shrink-0 flex-col items-center rounded-3xl border border-border bg-card px-6 py-8 text-center md:px-12 md:py-10"
                    >
                      <div
                        aria-hidden="true"
                        className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-xl font-semibold text-foreground"
                      >
                        {initials(review.author)}
                      </div>
                      <Stars rating={review.rating} />
                      <blockquote className="mt-5 max-w-2xl text-base leading-relaxed text-foreground md:text-xl md:leading-relaxed">
                        « {review.comment} »
                      </blockquote>
                      <figcaption className="mt-5">
                        <span className="font-semibold text-foreground">{review.author}</span>
                        <span className="block text-sm text-muted-foreground">
                          {formatDate(review.created_at)}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>

              {count > 1 && (
                <div className="mt-6 flex justify-center gap-2">
                  {reviews.map((review, i) => (
                    <button
                      key={review.id}
                      onClick={() => setCurrent(i)}
                      className={`h-3 rounded-full transition-all duration-300 ${
                        i === index ? "w-8 bg-primary" : "w-3 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                      }`}
                      aria-label={`Voir l'avis ${i + 1} sur ${count}`}
                      aria-current={i === index}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <Button
              size="lg"
              variant={formOpen ? "outline" : "default"}
              className="rounded-full px-8"
              onClick={handleAdd}
              aria-expanded={formOpen}
            >
              {myReview.data ? "Modifier mon avis" : "Ajouter un avis"}
            </Button>
          </div>

          {formOpen && isAuthenticated && <ReviewForm onDone={() => setFormOpen(false)} />}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
