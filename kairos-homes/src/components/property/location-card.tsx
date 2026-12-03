import { GraduationCap, Coffee, Trees, ShoppingBag, Navigation } from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Top-rated schools": GraduationCap,
  "Cafés nearby": Coffee,
  "Parks within walking distance": Trees,
  "Shops & groceries": ShoppingBag,
};

export function LocationCard({
  location,
  highlights,
}: {
  location: string;
  highlights: string[];
}) {
  return (
    <div>
      <h3 className="font-display text-2xl">Location</h3>
      <p className="mt-1 text-sm text-ink-muted">{location}</p>
      <ul className="mt-5 space-y-3">
        {highlights.map((item) => {
          const Icon = ICONS[item] ?? Navigation;
          return (
            <li key={item} className="flex items-center gap-3 text-sm text-ink-muted">
              <Icon className="h-4 w-4 text-accent" /> {item}
            </li>
          );
        })}
      </ul>
      <a
        href={`https://www.google.com/maps/search/${encodeURIComponent(location)}`}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent"
      >
        <Navigation className="h-3.5 w-3.5" /> Get directions
      </a>
    </div>
  );
}
