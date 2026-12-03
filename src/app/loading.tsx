import { BrandLoader } from "@/components/brand/brand-loader";

/**
 * Route-transition loader. Next.js renders this automatically while the next
 * route segment loads — e.g. opening a listing from the grid.
 */
export default function Loading() {
  return <BrandLoader />;
}
