import { useEffect, useState } from "react";
import { Slider } from "@/components/ui/slider";

interface PriceFilterProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

/** Text shown in a price box: whole numbers, no thousands separator. */
const toText = (price: number) => String(Math.round(price));

/** Reads what the visitor typed ("1 200", "99,5"…); null when it isn't a number. */
const parsePrice = (text: string): number | null => {
  const cleaned = text.replace(/\s/g, "").replace(",", ".");
  if (cleaned === "") return null;
  const price = Number(cleaned);
  return Number.isFinite(price) ? price : null;
};

const PriceFilter = ({ min, max, value, onChange }: PriceFilterProps) => {
  const upper = Math.max(min, max);
  const [draftRange, setDraftRange] = useState<[number, number]>(value);
  const [minText, setMinText] = useState(toText(value[0]));
  const [maxText, setMaxText] = useState(toText(value[1]));

  const showRange = (range: [number, number]) => {
    setDraftRange(range);
    setMinText(toText(range[0]));
    setMaxText(toText(range[1]));
  };

  useEffect(() => {
    setDraftRange(value);
    setMinText(toText(value[0]));
    setMaxText(toText(value[1]));
  }, [value]);

  /** Applies the two typed prices: kept in range, swapped if reversed. */
  const commitTyped = () => {
    let low = parsePrice(minText) ?? draftRange[0];
    let high = parsePrice(maxText) ?? draftRange[1];
    low = Math.min(Math.max(low, min), upper);
    high = Math.min(Math.max(high, min), upper);
    if (low > high) [low, high] = [high, low];
    const next: [number, number] = [Math.max(min, Math.floor(low)), Math.min(upper, Math.ceil(high))];
    showRange(next);
    if (next[0] !== value[0] || next[1] !== value[1]) onChange(next);
  };

  // Leaving one box for the other applies nothing yet: both prices are
  // applied together once focus leaves the two boxes (or on Enter).
  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const next = event.relatedTarget;
    if (next instanceof HTMLElement && next.dataset.priceInput === "true") return;
    commitTyped();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitTyped();
    }
  };

  const isDefault = draftRange[0] === min && draftRange[1] === upper;

  const inputClass =
    "h-9 w-full min-w-0 rounded-md border border-input bg-background pl-2.5 pr-11 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <section className="max-w-sm">
      <p className="mb-3 text-sm font-semibold">Filtrer par prix :</p>
      <Slider
        min={min}
        max={upper}
        step={1}
        value={draftRange}
        onValueChange={(nextValue) => {
          if (nextValue.length === 2) showRange([nextValue[0], nextValue[1]]);
        }}
        onValueCommit={(nextValue) => {
          if (nextValue.length === 2) onChange([nextValue[0], nextValue[1]]);
        }}
        aria-label="Filtrer par prix"
        className="mb-4"
      />
      <div className="flex items-end gap-2 text-sm">
        <label className="flex-1">
          <span className="mb-1 block text-xs text-muted-foreground">Min</span>
          <span className="relative block">
            <input
              type="text"
              inputMode="decimal"
              value={minText}
              onChange={(event) => setMinText(event.target.value)}
              onBlur={handleBlur}
              data-price-input="true"
              onKeyDown={handleKeyDown}
              aria-label="Prix minimum en dirhams"
              className={inputClass}
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              Dhs
            </span>
          </span>
        </label>
        <span className="pb-2 text-muted-foreground" aria-hidden="true">
          –
        </span>
        <label className="flex-1">
          <span className="mb-1 block text-xs text-muted-foreground">Max</span>
          <span className="relative block">
            <input
              type="text"
              inputMode="decimal"
              value={maxText}
              onChange={(event) => setMaxText(event.target.value)}
              onBlur={handleBlur}
              data-price-input="true"
              onKeyDown={handleKeyDown}
              aria-label="Prix maximum en dirhams"
              className={inputClass}
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              Dhs
            </span>
          </span>
        </label>
        <button
          type="button"
          onClick={() => {
            showRange([min, upper]);
            onChange([min, upper]);
          }}
          disabled={isDefault}
          className="h-9 rounded-md bg-secondary px-3 text-muted-foreground transition-colors hover:bg-secondary/80 disabled:cursor-default disabled:opacity-60"
        >
          Reset
        </button>
      </div>
    </section>
  );
};

export default PriceFilter;
