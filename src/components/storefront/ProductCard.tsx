"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Eye, Heart } from "lucide-react"
import { useCart } from "@/lib/cart"
import { useFavorites } from "@/lib/favorites"
import { ChristmasTreeMark } from "@/components/storefront/ChristmasTreeMark"

type Product = {
  id: string
  name: string
  price: number | null
  compareAtPrice: number | null
  variants: any[]
  images: string[]
}

type ProductCardProps = {
  product: Product
  currency: string
  basePath: string
  storeName?: string
  blackFriday?: boolean
  christmasSeason?: boolean
}

function money(currency: string, amount: number) {
  return `${currency} ${amount.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function maxPercentOff(product: Product) {
  let max = 0
  const candidates = product.variants?.length ? product.variants : [{ price: product.price, compareAtPrice: product.compareAtPrice }]
  for (const v of candidates) {
    const price = v?.price ?? product.price ?? 0
    const compare = v?.compareAtPrice ?? product.compareAtPrice
    if (compare != null && compare > price && compare > 0) {
      max = Math.max(max, Math.round((1 - price / compare) * 100))
    }
  }
  return max
}

function swatchColor(name: string) {
  const key = name.toLowerCase().trim()
  const map: Record<string, string> = {
    black: "#1c1917",
    white: "#f5f5f4",
    red: "#b91c1c",
    green: "#166534",
    blue: "#1d4ed8",
    navy: "#1e3a5f",
    pink: "#db2777",
    gold: "#ca8a04",
    beige: "#d6d3d1",
    brown: "#78350f",
    cream: "#fef3c7",
    grey: "#6b7280",
    gray: "#6b7280",
  }
  for (const [word, hex] of Object.entries(map)) {
    if (key.includes(word)) return hex
  }
  return "#d6d3d1"
}

function variantSwatches(variants: any[]) {
  return variants
    .filter((v) => v?.name && v.name !== "Default")
    .slice(0, 5)
    .map((v) => ({
      key: v.id ?? v.name,
      name: v.name as string,
      image: v.imageUrl as string | null | undefined,
      color: swatchColor(String(v.name)),
    }))
}

export function ProductCard({ product, currency, basePath, storeName, blackFriday, christmasSeason }: ProductCardProps) {
  const cart = useCart()
  const { isFavorite, toggleFavorite } = useFavorites()

  const variant = product.variants?.[0]
  const price = variant?.price ?? product.price ?? 0
  const compareAtPrice = variant?.compareAtPrice ?? product.compareAtPrice ?? null
  const imageUrl = variant?.imageUrl || product.images?.[0] || null
  const hoverImageUrl = product.images?.find((img) => img !== imageUrl) || null
  const onSale = compareAtPrice !== null && compareAtPrice > price
  const saved = onSale ? compareAtPrice - price : 0
  const percentOff = onSale && compareAtPrice > 0 ? Math.round((1 - price / compareAtPrice) * 100) : 0
  const topPercent = maxPercentOff(product)
  const hasChoices = (product.variants?.length ?? 0) > 1
  const soldOut = !hasChoices && typeof variant?.stockCount === "number" && variant.stockCount <= 0
  const showSaleBar = Boolean(blackFriday && onSale)
  const festive = Boolean(christmasSeason && !showSaleBar)
  const swatches = variantSwatches(product.variants ?? [])

  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const isFaved = ready && isFavorite(product.id)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    cart.addItem({
      variantId: variant?.id ?? product.id,
      productId: product.id,
      name: variant && variant.name !== "Default" ? `${product.name} - ${variant.name}` : product.name,
      price: price,
      quantity: 1,
      imageUrl: imageUrl,
      ...(typeof variant?.stockCount === "number" ? { maxQuantity: variant.stockCount } : {}),
    })
    cart.openDrawer()
  }

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleFavorite(product.id)
  }

  const productHref = `${basePath}/product/${product.id}`

  return (
    <Link
      href={productHref}
      className={`group flex h-full flex-col ${festive ? "rounded-sm bg-white shadow-[0_8px_30px_rgba(28,25,23,0.08)] ring-1 ring-stone-200/80" : ""}`}
    >
      <div
        className={`relative aspect-[3/4] overflow-hidden bg-[#efe8dc] ${
          festive ? "" : "ring-1 ring-[var(--store-line)]"
        }`}
      >
        {imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={product.name}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 ease-out ${
                hoverImageUrl ? "group-hover:opacity-0" : "group-hover:scale-[1.04]"
              }`}
            />
            {hoverImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hoverImageUrl}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-xl italic text-stone-400">
            {product.name}
          </div>
        )}

        {festive && (
          <div className="absolute left-2.5 top-2.5">
            <ChristmasTreeMark />
          </div>
        )}

        {(soldOut || (onSale && !showSaleBar && !festive)) && (
          <span className="absolute left-3 top-3 bg-[var(--store-paper)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--store-ink)]">
            {soldOut ? "Sold out" : "Sale"}
          </span>
        )}

        <div
          className={`absolute right-2.5 top-2.5 flex flex-col gap-2 transition-opacity ${
            festive ? "opacity-100" : isFaved ? "opacity-100" : "opacity-0 lg:group-hover:opacity-100"
          }`}
        >
          <button
            onClick={handleToggleFavorite}
            className={`flex h-9 w-9 items-center justify-center rounded-full shadow-sm ring-1 ring-stone-200/80 ${
              festive ? "bg-white/95 text-stone-800" : "text-white drop-shadow-md"
            }`}
            aria-label={isFaved ? "Remove from favourites" : "Add to favourites"}
          >
            <Heart className={`h-4 w-4 ${isFaved ? "fill-current" : ""}`} strokeWidth={1.5} />
          </button>
          {festive && (
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-stone-800 shadow-sm ring-1 ring-stone-200/80"
              aria-hidden
            >
              <Eye className="h-4 w-4" strokeWidth={1.5} />
            </span>
          )}
        </div>
      </div>

      {showSaleBar && (
        <div className="bg-[var(--store-gold)] px-3 py-2.5 text-[#f7f3ec]">
          {storeName && (
            <p className="text-[10px] font-semibold uppercase leading-tight tracking-[0.16em]">{storeName}</p>
          )}
          <p className="mt-1.5 whitespace-nowrap text-[13px] font-semibold leading-none">Save {money(currency, saved)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="bg-[#f7f3ec] px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[var(--store-gold)]">
              Black Friday
            </span>
            {percentOff > 0 && (
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em]">{percentOff}% off</span>
            )}
          </div>
        </div>
      )}

      {festive && (
        <div className="bg-[#1b4332] px-3 py-2.5 text-[#f7f3ec]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              {storeName && (
                <p className="truncate text-[9px] font-semibold uppercase tracking-[0.18em] text-white/85">{storeName}</p>
              )}
              {onSale ? (
                <p className="mt-1 text-[13px] font-bold leading-none">Save {money(currency, saved)}</p>
              ) : (
                <p className="mt-1 text-[11px] font-medium leading-snug text-white/90">Holiday favourite</p>
              )}
            </div>
            <span className="shrink-0 bg-[#d4a017] px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#1b4332]">
              Christmas
            </span>
          </div>
          {topPercent > 0 && (
            <p className="mt-2 text-right text-[9px] font-semibold uppercase tracking-[0.16em] text-white/80">
              {topPercent > percentOff ? `Up to ${topPercent}% off` : `${percentOff}% off`}
            </p>
          )}
        </div>
      )}

      <div className={`flex flex-1 flex-col ${festive ? "px-3 pb-3 pt-3" : "pt-4"}`}>
        <h3
          className={`line-clamp-2 min-h-[2.75em] leading-snug text-[var(--store-ink)] md:min-h-[2.85em] ${
            festive ? "font-display text-lg font-semibold not-italic md:text-xl" : "font-display text-lg italic md:text-xl"
          }`}
        >
          {product.name}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] tracking-wide">
          <span className={onSale ? "font-semibold text-[#c2410c]" : "text-[var(--store-muted)]"}>{money(currency, price)}</span>
          {onSale && percentOff > 0 && festive && (
            <span className="rounded-sm bg-[#fce7f3] px-1.5 py-0.5 text-[10px] font-bold text-[#be185d]">-{percentOff}%</span>
          )}
          {onSale && <span className="text-xs text-stone-400 line-through">{money(currency, compareAtPrice!)}</span>}
        </div>

        {swatches.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {swatches.map((s) =>
              s.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={s.key}
                  src={s.image}
                  alt=""
                  className="h-5 w-5 rounded-full object-cover ring-1 ring-stone-300"
                />
              ) : (
                <span
                  key={s.key}
                  title={s.name}
                  className="h-5 w-5 rounded-full ring-1 ring-stone-300"
                  style={{ backgroundColor: s.color }}
                />
              )
            )}
          </div>
        )}

        {!soldOut && (
          <div className="mt-auto pt-3">
            {hasChoices ? (
              <span className="flex h-10 items-center justify-center bg-[var(--store-ink)] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f7f3ec]">
                {festive ? "Select options" : "Choose options"}
              </span>
            ) : (
              <button
                onClick={handleAddToCart}
                className="flex h-10 w-full items-center justify-center bg-[var(--store-ink)] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f7f3ec]"
                aria-label="Add to bag"
              >
                {festive ? "Add to bag" : "Add to bag"}
              </button>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}