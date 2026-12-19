import { Link } from "react-router-dom";
import { ZelligeCorner } from "@/components/brand/Zellige";

interface SeasonalBannerProps {
  title: string;
  bgColor: string;
  /** Where the card leads, e.g. a product search. */
  to: string;
}

const SeasonalBanner = ({ title, bgColor, to }: SeasonalBannerProps) => {
  return (
    <Link
      to={to}
      className={`${bgColor} group relative overflow-hidden rounded-2xl border border-border/60 p-4 md:p-12 text-center hover-lift h-[160px] md:h-[280px] flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
    >
      <ZelligeCorner corner="top-right" className="h-10 w-10 md:h-20 md:w-20" />
      <h3 className="relative text-base md:text-2xl font-heading font-semibold text-foreground mb-4">
        {title}
      </h3>
      <span className="relative inline-flex h-10 items-center rounded-full border border-primary/70 px-4 text-sm font-medium text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        Voir tous
      </span>
    </Link>
  );
};

export default SeasonalBanner;
