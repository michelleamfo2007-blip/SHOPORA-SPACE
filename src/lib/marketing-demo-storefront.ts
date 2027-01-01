import type { FeaturedStorefront } from "@/components/marketing/mockups"

/** Shown on the homepage when no live store is available from the database. */
export const MARKETING_DEMO_STOREFRONT: FeaturedStorefront = {
  demo: true,
  name: "Atelier Accra",
  domain: "yourstore.shopora.space",
  announcement: "Free Accra delivery on orders over GHS 200",
  headline: "Made in Accra, worn everywhere.",
  subtext: "New season drops — linen, kente accents and everyday pieces.",
  heroImage:
    "https://images.unsplash.com/photo-1483984388994-26175769dcb0?auto=format&fit=crop&w=900&q=80",
  products: [
    {
      name: "Kente print shirt",
      price: "GHS 180",
      image:
        "https://images.unsplash.com/photo-1594932227020-3311b81e5c0d?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Linen two-piece",
      price: "GHS 420",
      image:
        "https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Beaded bracelet set",
      price: "GHS 60",
      image:
        "https://images.unsplash.com/photo-1611591434241-7839934a896a?auto=format&fit=crop&w=600&q=80",
    },
  ],
}