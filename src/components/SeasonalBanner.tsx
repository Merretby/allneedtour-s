import { Button } from "@/components/ui/button";
import { ZelligeCorner } from "@/components/brand/Zellige";

interface SeasonalBannerProps {
  title: string;
  bgColor: string;
}

const SeasonalBanner = ({ title, bgColor }: SeasonalBannerProps) => {
  return (
    <div
      className={`${bgColor} relative overflow-hidden rounded-2xl border border-border/60 p-4 md:p-12 text-center hover-lift h-[160px] md:h-[280px] flex flex-col items-center justify-center`}
    >
      <ZelligeCorner corner="top-right" className="h-10 w-10 md:h-20 md:w-20" />
      <h3 className="relative text-base md:text-2xl font-heading font-semibold text-foreground mb-4">
        {title}
      </h3>
      <Button variant="outline" className="relative rounded-full">
        Voir tous
      </Button>
    </div>
  );
};

export default SeasonalBanner;
