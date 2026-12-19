import { useId } from "react";
import { cn } from "@/lib/utils";

/*
 * Moroccan Zellige ornaments, drawn from the PARAMAZAR BY HASNA brand sheet:
 * turquoise eight-point stars alternating with gold stars, deep-teal
 * triangles along the edges, framed by thin gold rules.
 * Colours come from the brand tokens (index.css), never hard-coded.
 */

const C = {
  teal: "hsl(var(--brand-teal))",
  turquoise: "hsl(var(--brand-turquoise))",
  gold: "hsl(var(--brand-gold))",
  cream: "hsl(var(--brand-cream))",
};

/** Points of an eight-point star (two squares at 45°), optionally rotated. */
function star(cx: number, cy: number, outer: number, inner: number, rotate = 0): string {
  const points: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 8) * i - Math.PI / 2 + rotate;
    points.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(" ");
}

const TILT = Math.PI / 8; // gold stars sit a half-step round, so their points interlock

/** One 40×40 tile of the band; it repeats seamlessly in both directions. */
const Tile = ({ background = true }: { background?: boolean }) => (
  <>
    {background && <rect width="40" height="40" fill={C.cream} />}
    {/* deep-teal teeth on the edges (they form diamonds when tiles stack) */}
    <polygon points="3,0 17,0 10,7.5" fill={C.teal} />
    <polygon points="23,0 37,0 30,7.5" fill={C.teal} />
    <polygon points="3,40 17,40 10,32.5" fill={C.teal} />
    <polygon points="23,40 37,40 30,32.5" fill={C.teal} />
    {/* turquoise star with a cream heart */}
    <polygon points={star(20, 20, 13, 8.6)} fill={C.turquoise} />
    <polygon points={star(20, 20, 4.2, 2.8)} fill={C.cream} />
    {/* gold stars shared with the neighbouring tiles */}
    <polygon points={star(0, 20, 9, 5.9, TILT)} fill={C.gold} />
    <polygon points={star(40, 20, 9, 5.9, TILT)} fill={C.gold} />
    <polygon points={star(0, 20, 2.6, 1.7, TILT)} fill={C.cream} />
    <polygon points={star(40, 20, 2.6, 1.7, TILT)} fill={C.cream} />
    {/* small deep-teal kites at the corners close the gaps */}
    <polygon points="0,4 3,7.5 0,11 -3,7.5" fill={C.turquoise} opacity="0.55" />
    <polygon points="40,4 43,7.5 40,11 37,7.5" fill={C.turquoise} opacity="0.55" />
    <polygon points="0,29 3,32.5 0,36 -3,32.5" fill={C.turquoise} opacity="0.55" />
    <polygon points="40,29 43,32.5 40,36 37,32.5" fill={C.turquoise} opacity="0.55" />
  </>
);

/** All-over field tile: stars on a diagonal grid, for areas (corners, panels). */
const FieldTile = () => (
  <>
    <rect width="40" height="40" fill={C.cream} />
    {/* deep-teal diamonds on the edges */}
    {[[20, 0], [0, 20], [40, 20], [20, 40]].map(([x, y]) => (
      <polygon key={`${x}-${y}`} points={`${x},${y - 5} ${x + 5},${y} ${x},${y + 5} ${x - 5},${y}`} fill={C.teal} />
    ))}
    {/* gold stars on the corners */}
    {[[0, 0], [40, 0], [0, 40], [40, 40]].map(([x, y]) => (
      <polygon key={`g${x}-${y}`} points={star(x, y, 9.5, 6.2, TILT)} fill={C.gold} />
    ))}
    {/* turquoise star in the middle */}
    <polygon points={star(20, 20, 12.5, 8.3)} fill={C.turquoise} />
    <polygon points={star(20, 20, 4, 2.7)} fill={C.cream} />
  </>
);

interface ZelligeBandProps {
  /** Height of the band in pixels; the stars scale with it. */
  height?: number;
  /** Thin gold rules above and below the pattern. */
  rules?: boolean;
  className?: string;
}

/** Horizontal Zellige frieze, for the header and footer edges. */
export const ZelligeBand = ({ height = 14, rules = true, className }: ZelligeBandProps) => {
  const id = useId().replace(/:/g, "");
  const rule = Math.max(1, Math.round(height / 12));
  const inner = rules ? height - rule * 2 - 2 : height;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={cn("block w-full", className)}
      height={height}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id={`zb-${id}`}
          width={inner}
          height={inner}
          patternUnits="userSpaceOnUse"
          y={rules ? rule + 1 : 0}
        >
          <g transform={`scale(${inner / 40})`}>
            <Tile />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height={height} fill={C.cream} />
      <rect y={rules ? rule + 1 : 0} width="100%" height={inner} fill={`url(#zb-${id})`} />
      {rules && (
        <>
          <rect width="100%" height={rule} fill={C.gold} />
          <rect y={height - rule} width="100%" height={rule} fill={C.gold} />
        </>
      )}
    </svg>
  );
};

/** Small centred ornament (gold rule · star · gold rule) under section titles. */
export const ZelligeOrnament = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 160 20"
    className={cn("mx-auto block h-4 w-36", className)}
  >
    <line x1="4" y1="10" x2="62" y2="10" stroke={C.gold} strokeWidth="1.2" strokeLinecap="round" />
    <line x1="98" y1="10" x2="156" y2="10" stroke={C.gold} strokeWidth="1.2" strokeLinecap="round" />
    <polygon points={star(68, 10, 3, 1.9)} fill={C.turquoise} />
    <polygon points={star(92, 10, 3, 1.9)} fill={C.turquoise} />
    <polygon points={star(80, 10, 9, 5.8)} fill={C.gold} />
    <polygon points={star(80, 10, 3.4, 2.2)} fill={C.cream} />
  </svg>
);

type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

const FLIP: Record<Corner, string> = {
  "top-left": "",
  "top-right": "-scale-x-100",
  "bottom-left": "-scale-y-100",
  "bottom-right": "-scale-x-100 -scale-y-100",
};

const POSITION: Record<Corner, string> = {
  "top-left": "left-0 top-0",
  "top-right": "right-0 top-0",
  "bottom-left": "bottom-0 left-0",
  "bottom-right": "bottom-0 right-0",
};

/**
 * Quarter-arch corner, echoing the arch of the logo. Place it inside a
 * `relative overflow-hidden` container; it never covers the content area.
 */
export const ZelligeCorner = ({
  corner = "top-left",
  className,
}: {
  corner?: Corner;
  className?: string;
}) => {
  const id = useId().replace(/:/g, "");
  const r1 = 62;
  const r2 = 96;
  const ring = `M ${r1},0 A ${r1},${r1} 0 0 1 0,${r1} L 0,${r2} A ${r2},${r2} 0 0 0 ${r2},0 Z`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 120"
      className={cn(
        "pointer-events-none absolute h-20 w-20 md:h-28 md:w-28",
        POSITION[corner],
        FLIP[corner],
        className
      )}
    >
      <defs>
        <pattern id={`zc-${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <g transform="scale(0.4)">
            <FieldTile />
          </g>
        </pattern>
        <clipPath id={`zr-${id}`}>
          <path d={ring} />
        </clipPath>
      </defs>
      <path d={ring} fill={`url(#zc-${id})`} clipPath={`url(#zr-${id})`} />
      <path d={`M ${r1 - 4},0 A ${r1 - 4},${r1 - 4} 0 0 1 0,${r1 - 4}`} fill="none" stroke={C.gold} strokeWidth="2" />
      <path d={`M ${r2 + 4},0 A ${r2 + 4},${r2 + 4} 0 0 1 0,${r2 + 4}`} fill="none" stroke={C.gold} strokeWidth="2" />
      <path d={`M ${r2 + 11},0 A ${r2 + 11},${r2 + 11} 0 0 1 0,${r2 + 11}`} fill="none" stroke={C.teal} strokeWidth="5" />
    </svg>
  );
};

/** Single eight-point star, for small accents (badges, selected states). */
export const ZelligeStar = ({ className, tone = "gold" }: { className?: string; tone?: "gold" | "turquoise" }) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" className={cn("inline-block h-3 w-3", className)}>
    <polygon points={star(10, 10, 9.5, 6.2)} fill={tone === "gold" ? C.gold : C.turquoise} />
    <polygon points={star(10, 10, 3.4, 2.2)} fill={C.cream} />
  </svg>
);
