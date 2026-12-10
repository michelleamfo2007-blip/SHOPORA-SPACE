"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useCart } from "@/lib/cart";
import { ShoppingBag, X } from "lucide-react";
import { useRouter } from "next/navigation";

function subscribeToNothing() {
  return () => {};
}

interface CartDrawerProps {
  currency: string;
  basePath: string;
}

function money(currency: string, amount: number) {
  return `${currency} ${amount.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function CartDrawer({ currency, basePath }: CartDrawerProps) {
  const isMounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const cart = useCart();
  const router = useRouter();
  const isOpen = cart.isDrawerOpen;

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const totalItems = isMounted ? cart.getTotalItems() : 0;
  const totalPrice = cart.getTotalPrice();

  const bagButton = (
    <button
      onClick={cart.openDrawer}
      className="relative -mr-2 flex h-10 w-10 items-center justify-center text-[var(--store-ink)]"
      aria-label={`Open bag, ${totalItems} items`}
    >
      <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
      {totalItems > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-[var(--store-gold)] px-1 text-[10px] font-medium text-[#f7f3ec]">
          {totalItems > 99 ? "99+" : totalItems}
        </span>
      )}
    </button>
  );

  const drawerLayer =
    isMounted &&
    createPortal(
      <>
        <div
          className={`fixed inset-0 z-[100] bg-stone-950/30 backdrop-blur-[2px] transition-opacity duration-300 ${
            isOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={cart.closeDrawer}
          aria-hidden={!isOpen}
        />

        <aside
          className={`fixed inset-y-0 right-0 z-[100] flex w-full max-w-md flex-col bg-[var(--store-paper)] transition-[transform,visibility] duration-300 ease-out ${
            isOpen ? "visible translate-x-0 shadow-2xl" : "invisible translate-x-full"
          }`}
          aria-hidden={!isOpen}
          inert={!isOpen}
        >
        <div className="flex items-center justify-between border-b border-[var(--store-line)] px-6 py-4">
          <div>
            <p className="store-kicker">The bag</p>
            <h2 className="font-display text-2xl italic text-[var(--store-ink)]">
              {totalItems > 0 ? `${totalItems} piece${totalItems === 1 ? "" : "s"}` : "Your bag"}
            </h2>
          </div>
          <button
            onClick={cart.closeDrawer}
            className="-mr-2 flex h-10 w-10 items-center justify-center text-stone-500 hover:text-stone-900"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-5 h-10 w-10 text-stone-300" strokeWidth={1} />
              <p className="font-display text-2xl text-stone-900">Your bag is empty</p>
              <p className="mt-2 text-sm text-stone-500">Find something you love and it will appear here.</p>
              <button
                onClick={() => {
                  cart.closeDrawer();
                  router.push(`${basePath}/products`);
                }}
                className="store-btn mt-8"
              >
                Start shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--store-line)]">
              {cart.items.map((item) => (
                <li key={item.variantId} className="flex gap-4 py-6">
                  <div className="h-28 w-22 shrink-0 overflow-hidden bg-[#efe8dc] ring-1 ring-[var(--store-line)]">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-stone-300">
                        <ShoppingBag className="h-5 w-5" strokeWidth={1} />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <h3 className="line-clamp-2 font-display text-lg italic leading-tight text-[var(--store-ink)]">{item.name}</h3>
                      <p className="whitespace-nowrap text-sm text-[var(--store-gold)]">{money(currency, item.price * item.quantity)}</p>
                    </div>
                    <p className="mt-1 text-xs text-[var(--store-muted)]">{money(currency, item.price)} each</p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center gap-3 text-[var(--store-ink)]">
                        <button
                          onClick={() => cart.updateQuantity(item.variantId, item.quantity - 1)}
                          className="text-lg leading-none text-[var(--store-muted)] hover:text-[var(--store-ink)]"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="min-w-5 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => cart.updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={typeof item.maxQuantity === "number" && item.quantity >= item.maxQuantity}
                          className="text-lg leading-none text-[var(--store-muted)] hover:text-[var(--store-ink)] disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      {typeof item.maxQuantity === "number" && item.quantity >= item.maxQuantity && (
                        <span className="text-[11px] text-[var(--store-muted)]">That’s all we have in stock</span>
                      )}
                      <button
                        type="button"
                        onClick={() => cart.removeItem(item.variantId)}
                        className="text-xs text-stone-500 underline underline-offset-4 hover:text-stone-900"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-[var(--store-line)] px-6 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="flex justify-between text-sm">
              <p className="store-kicker">Subtotal</p>
              <p className="font-medium text-[var(--store-ink)]">{money(currency, totalPrice)}</p>
            </div>
            <p className="mt-2 text-xs text-[var(--store-muted)]">Delivery fee is paid to the rider on arrival.</p>
            <button
              onClick={() => {
                cart.closeDrawer();
                router.push(`${basePath}/checkout`);
              }}
              className="store-btn mt-5 h-13 w-full"
            >
              Checkout
            </button>
            <button
              onClick={cart.closeDrawer}
              className="mt-3 w-full text-center text-xs text-stone-500 underline underline-offset-4 hover:text-stone-900"
            >
              Continue shopping
            </button>
          </div>
        )}
      </aside>
      </>,
      document.body
    );

  return (
    <>
      {bagButton}
      {drawerLayer}
    </>
  );
}
