import { Hero } from "@/components/home/hero";
import { FeaturedListings } from "@/components/home/featured-listings";
import { JournalHighlights } from "@/components/home/journal-highlights";
import { EntranceSplash } from "@/components/brand/entrance-splash";

export default function HomePage() {
  return (
    <>
      <EntranceSplash />
      <Hero />
      <FeaturedListings />
      <JournalHighlights />
    </>
  );
}
