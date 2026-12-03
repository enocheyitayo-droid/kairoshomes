import { BrandLoader } from "@/components/brand/brand-loader";

/**
 * Route-transition loader. Next.js renders this automatically while the next
 * route segment is being fetched — e.g. when a visitor opens a listing from
 * the grid. No wiring on navigation links is required.
 */
export default function Loading() {
  return <BrandLoader />;
}
