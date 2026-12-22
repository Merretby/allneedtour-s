import { lazy } from "react";
import { useParams } from "react-router-dom";
import Catalog from "@/pages/Catalog";
import { useBrands } from "@/lib/api/hooks";

const NotFound = lazy(() => import("./NotFound"));

/** One brand's collection: the catalogue, limited to that brand. */
const Brand = () => {
  const { slug = "" } = useParams();
  const { data: brands } = useBrands();
  const brand = brands?.find((item) => item.slug === slug);

  // The admin removed this brand (or the address is wrong).
  if (brands && !brand) return <NotFound />;

  // The key starts each brand with fresh filters and page number.
  return <Catalog key={slug} brand={{ slug, name: brand?.name ?? "" }} />;
};

export default Brand;
