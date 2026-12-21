import { db } from "@/lib/db"
import { DEFAULT_VARIANT_NAME } from "@/lib/product-variants"

const SAMPLE_CATALOG = [
  {
    name: "Sample · Classic tee",
    description:
      "This is a demo product from Shopora so you can see how your shop looks. Edit the name, price and photo — or delete it and add your own items.",
    price: 120,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Sample · Tote bag",
    description: "Placeholder product. Replace with something you actually sell.",
    price: 85,
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Sample · Gift set",
    description: "Placeholder product. Tap to edit or remove when you are ready.",
    price: 200,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  },
] as const

/** Adds three visible demo products so a new seller can preview their storefront (Wix-style). */
export async function seedSampleProductsIfEmpty(storeId: string) {
  const count = await db.product.count({ where: { storeId } })
  if (count > 0) return { seeded: 0 as const }

  for (const item of SAMPLE_CATALOG) {
    await db.product.create({
      data: {
        storeId,
        name: item.name,
        description: item.description,
        status: "ACTIVE",
        visibility: "VISIBLE",
        isSample: true,
        price: item.price,
        stockCount: 10,
        images: [item.image],
        variants: {
          create: {
            name: DEFAULT_VARIANT_NAME,
            price: item.price,
            stockCount: 10,
            imageUrl: item.image,
          },
        },
      },
    })
  }

  return { seeded: SAMPLE_CATALOG.length }
}

export async function deleteSampleProducts(storeId: string) {
  const removed = await db.product.deleteMany({ where: { storeId, isSample: true } })
  return removed.count
}