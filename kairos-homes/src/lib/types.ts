export type ListingStatus = "Available" | "Featured" | "Under Contract" | "Sold" | "Rented";

export type PropertyType =
  | "Apartment"
  | "House"
  | "Duplex"
  | "Penthouse"
  | "Terrace"
  | "Land"
  | "Office"
  | "Commercial";

export type ListingType = "For Sale" | "For Rent" | "Short Let";

export const ALL_PROPERTY_TYPES: PropertyType[] = [
  "Apartment",
  "House",
  "Duplex",
  "Penthouse",
  "Terrace",
  "Land",
  "Office",
  "Commercial",
];

export const ALL_LISTING_TYPES: ListingType[] = ["For Sale", "For Rent", "Short Let"];
export const ALL_LISTING_STATUSES: ListingStatus[] = [
  "Available",
  "Featured",
  "Under Contract",
  "Sold",
  "Rented",
];

export type ArtVariant =
  | "villa-dusk"
  | "loft-twilight"
  | "estate-amber"
  | "coastal-glow"
  | "skyline-wire";

export type RoomKey =
  | "living"
  | "kitchen"
  | "primary-suite"
  | "bath"
  | "closet"
  | "exterior"
  | "office"
  | "deck";

export interface ListingRoom {
  key: RoomKey;
  label: string;
}

export interface Listing {
  id: string;
  slug: string;
  title: string;
  location: string;
  price: number;
  status: ListingStatus;
  featured: boolean;
  beds: number;
  baths: number;
  sqft: number;
  art: ArtVariant;
  /** Property category (Apartment, House, etc.) for filtering & search. */
  propertyType: PropertyType;
  /** Sale / Rent / Short-Let — orthogonal to status, drives the price label. */
  listingType: ListingType;
  /**
   * Optional real photo URL (local /public path or any https URL) for the
   * hero/card image. When unset, Photo components also try a conventional
   * local path (/images/listings/<slug>/cover.jpg) before falling back to
   * the hand-drawn illustration -- see src/components/ui/photo.tsx.
   */
  image?: string;
  /**
   * Optional gallery of additional photos, in the order they should appear.
   * Each is an http(s) URL or a /public path. When present, the property
   * detail page uses these in the gallery; when empty, the gallery falls
   * back to the per-room illustrations as before.
   */
  photos?: string[];
  badge?: "NEW" | "FEATURED";
  description: string;
  amenities: string[];
  neighborhood: string[];
  rooms: ListingRoom[];
  likes: number;
  createdAt: string;
}

export type JournalCategory =
  | "Strategy"
  | "Psychology"
  | "Buying"
  | "Etiquette";

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  category: JournalCategory;
  date: string;
  excerpt: string;
  body: string[];
  art: ArtVariant;
  readMinutes: number;
}

export type OrderType = "Viewing" | "Reservation Order" | "Offer/Inquiry";
export type OrderStatus = "New" | "Confirmed" | "Completed" | "Cancelled";

export interface OrderRecord {
  id: string;
  reference: string;
  listingId: string;
  type: OrderType;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes?: string;
  scheduledDate: string;
  status: OrderStatus;
  createdAt: string;
  amount: number;
}

export type PaymentMethod = "Viewing Fee" | "Reservation Deposit" | "Offer Earnest Money";
export type PaymentStatus = "Pending" | "Paid" | "Refunded";

export interface PaymentRecord {
  id: string;
  transactionId: string;
  orderId: string;
  listingId: string;
  clientName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
  cardLast4: string;
}
