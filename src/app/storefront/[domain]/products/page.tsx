import { notFound } from "next/navigation";
import { getStoreByHost } from "@/lib/tenant";
import { db } from "@/lib/db";
import { getStorefrontBasePath } from "@/lib/storefront";
import { ProductsClient } from "./ProductsClient";
import { blackFridayIsLive, withSaleOnProduct } from "@/lib/black-friday";
import { christmasSeasonIsLive } from "@/lib/christmas-season";
import { FestiveCollectionHeading } from "@/components/storefront/FestiveCollectionHeading";

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ domain: string }>;
  searchParams: Promise<{ q?: string; category?: string; search?: string }>;
}) {
  const { domain } = await params;
  const { q, category, search } = await searchParams;
  const store = await getStoreByHost(domain);

  if (!store) {
    notFound();
  }

  const basePath = await getStorefrontBasePath(domain);

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: { storeId: store.id, status: "ACTIVE", visibility: "VISIBLE" },
      include: {
        variants: { take: 6 },
        categories: { select: { slug: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.category.findMany({
      where: { storeId: store.id, products: { some: { status: "ACTIVE", visibility: "VISIBLE" } } },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const christmas = christmasSeasonIsLive();
  const saleLive = blackFridayIsLive(store);

  return (
    <div>
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-12 md:px-8 md:pt-20">
        {christmas ? (
          <FestiveCollectionHeading kicker="The collection" title="In stock" align="center" />
        ) : (
          <>
            <p className="store-kicker">{store.name}</p>
            <h1 className="mt-4 font-display text-5xl md:text-7xl">The collection</h1>
            <div className="store-rule mx-auto mt-6 w-16" />
          </>
        )}
      </div>
      <ProductsClient
        products={products.map((p) => ({ ...withSaleOnProduct(p, saleLive), categorySlugs: p.categories.map((c) => c.slug) }))}
        categories={categories}
        currency={store.currency}
        basePath={basePath}
        storeName={store.name}
        blackFriday={saleLive}
        christmasSeason={christmas}
        initialQuery={q ?? ""}
        initialCategory={category ?? ""}
        autoFocusSearch={search === "1"}
      />
    </div>
  );
}
