import { Hero } from "@/components/home/hero";
import { About } from "@/components/home/about";
import { Services } from "@/components/home/services";
import { FeaturedListings } from "@/components/home/featured-listings";
import { Contact } from "@/components/home/contact";
import { EntranceSplash } from "@/components/brand/entrance-splash";

export default function HomePage() {
  return (
    <>
      <EntranceSplash />
      <Hero />
      <About />
      <Services />
      <FeaturedListings />
      <Contact />
    </>
  );
}
