import {
  Armchair,
  ChefHat,
  Thermometer,
  WashingMachine,
  Shirt,
  Home as HomeIcon,
  ParkingSquare,
  Sparkles,
  TreePine,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Hardwood floors": Armchair,
  "Chef's kitchen": ChefHat,
  "Central heating & A/C": Thermometer,
  "In-unit laundry": WashingMachine,
  "Walk-in closets": Shirt,
  "Smart home": HomeIcon,
  "Off-street parking": ParkingSquare,
  "Energy-efficient windows": Sparkles,
  "Private outdoor space": TreePine,
};

export function AmenitiesGrid({ amenities }: { amenities: string[] }) {
  return (
    <div>
      <h3 className="font-display text-2xl">Amenities</h3>
      <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
        {amenities.map((amenity) => {
          const Icon = ICONS[amenity] ?? Sparkles;
          return (
            <div key={amenity} className="flex items-center gap-3 text-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                <Icon className="h-4 w-4" />
              </span>
              {amenity}
            </div>
          );
        })}
      </div>
    </div>
  );
}
