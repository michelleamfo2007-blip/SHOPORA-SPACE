import { db } from "@/lib/db"

export type StoreSetupStepKey = "logo" | "payments" | "products" | "test_order"

export type StoreSetupStep = {
  key: StoreSetupStepKey
  label: string
  hint: string
  done: boolean
}

export type StoreSetup = {
  percent: number
  steps: StoreSetupStep[]
  storeSlug: string
}

/** Focused checklist: logo, MoMo, first real product, first order. */
export async function getStoreSetup(storeId: string): Promise<StoreSetup | null> {
  const [store, payment, ownProductsWithPhotos, sampleCount, orderCount] = await Promise.all([
    db.store.findUnique({
      where: { id: storeId },
      select: { slug: true, logoUrl: true },
    }),
    db.storePaymentSetting.findUnique({
      where: { storeId },
      select: { mobileMoneyNumber: true, accountNumber: true },
    }),
    db.product.count({
      where: { storeId, isSample: false, status: "ACTIVE", visibility: "VISIBLE", images: { isEmpty: false } },
    }),
    db.product.count({ where: { storeId, isSample: true } }),
    db.order.count({ where: { storeId } }),
  ])
  if (!store) return null

  const steps: StoreSetupStep[] = [
    { key: "logo", label: "Upload your logo", hint: "Shown beside your store name", done: !!store.logoUrl },
    {
      key: "payments",
      label: "Add your MoMo or bank details",
      hint: "So customers can pay you at checkout",
      done: !!(payment?.mobileMoneyNumber?.trim() || payment?.accountNumber?.trim()),
    },
    {
      key: "products",
      label: "Add your first product",
      hint:
        sampleCount > 0
          ? `We added ${sampleCount} demo items — edit or replace them with yours`
          : ownProductsWithPhotos >= 1
            ? "You're set"
            : "Name, photo and price for something you sell",
      done: ownProductsWithPhotos >= 1,
    },
    {
      key: "test_order",
      label: "Place a test order",
      hint:
        orderCount > 0
          ? "You've received at least one order"
          : "Open your shop link and walk through checkout once",
      done: orderCount >= 1,
    },
  ]

  const done = steps.filter((s) => s.done).length
  return { percent: Math.round((done / steps.length) * 100), steps, storeSlug: store.slug }
}