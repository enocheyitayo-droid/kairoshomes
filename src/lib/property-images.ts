const PROPERTY_IMAGES: Record<string, string> = {
  "the-pinecrest": "/images/pinecrest.jpg",
  "marina-loft": "/images/marina.jpg",
  "the-aldridge": "/images/aldridge.jpg",
  "sunset-vista": "/images/hero-home.jpg",
};

export function propertyImage(slug: string) {
  return PROPERTY_IMAGES[slug] ?? "/images/hero-home.jpg";
}
