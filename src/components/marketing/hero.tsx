"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  BrowserStorefront,
  Phone,
  SellerHomeScreen,
  type FeaturedStorefront,
} from "@/components/marketing/mockups";
import { ChristmasTree } from "@/components/christmas/ChristmasTree";

export function Hero({ store, festive = false }: { store?: FeaturedStorefront | null; festive?: boolean }) {
  return (
    <section
      className={`relative overflow-hidden px-5 pb-16 md:pb-24 ${festive ? "pt-36 md:pt-44" : "pt-32 md:pt-40"}`}
    >
      <div
        className={`pointer-events-none absolute inset-0 -z-10 ${
          festive
            ? "bg-[radial-gradient(55%_45%_at_75%_15%,rgba(45,106,79,0.14),transparent_68%),radial-gradient(40%_35%_at_15%_85%,rgba(212,160,23,0.12),transparent_70%),radial-gradient(30%_30%_at_50%_50%,rgba(200,161,101,0.08),transparent_65%)]"
            : "bg-[radial-gradient(60%_50%_at_70%_20%,rgba(200,161,101,0.18),transparent_70%),radial-gradient(40%_40%_at_10%_80%,rgba(28,25,23,0.06),transparent_70%)]"
        }`}
      />
      {festive && (
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.9) 1px, transparent 1px), radial-gradient(circle at 70% 60%, rgba(255,255,255,0.7) 1px, transparent 1px)",
            backgroundSize: "120px 120px, 180px 180px",
          }}
          aria-hidden
        />
      )}

      {festive && (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute right-4 top-28 hidden opacity-90 md:block lg:right-12 lg:top-32"
          aria-hidden
        >
          <ChristmasTree size="lg" decorated className="drop-shadow-md" />
        </motion.div>
      )}

      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          {festive ? (
            <div className="flex flex-col items-center gap-4">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="flex justify-center drop-shadow-sm"
                aria-hidden
              >
                <ChristmasTree size="hero" decorated />
              </motion.div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#1b4332]/20 bg-[#1b4332]/5 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#1b4332]">
                <ChristmasTree size="sm" decorated className="!h-4 !w-4" />
                Festive season on Shopora
              </span>
            </div>
          ) : (
            <p className="text-[11px] uppercase tracking-[0.32em] text-stone-500">
              Online store · Seller app · Accra delivery
            </p>
          )}
          <h1 className="mt-6 font-display text-[3.4rem] leading-[0.92] tracking-[-0.02em] text-[#12100e] md:text-[6.2rem]">
            {festive ? (
              <>
                Christmas-ready
                <br />
                <span className="italic text-[#2d6a4f]">shops</span> for Ghana.
              </>
            ) : (
              <>
                Your shop,
                <br />
                <span className="italic text-[#8a6a3d]">beautifully</span> run.
              </>
            )}
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-stone-600 md:text-lg">
            {festive
              ? "Launch a storefront with festive product grids, seasonal styling for your customers, and the same MoMo checkout you trust — ready for December sales."
              : "A storefront that looks like your brand, an app to run it from your phone, and riders who deliver across Accra. Customers pay you directly by Mobile Money or bank — Shopora takes nothing from the sale."}
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/signup"
              className={`inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-medium text-white transition-colors ${
                festive ? "bg-[#1b4332] hover:bg-[#2d6a4f]" : "bg-[#12100e] hover:bg-stone-800"
              }`}
            >
              {festive ? "Open your shop for December" : "Start your free month"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="#app" className="text-sm font-medium text-stone-700 underline decoration-stone-300 underline-offset-[6px] hover:text-stone-950">
              See the iOS & Android app
            </Link>
          </div>
          <p className="mt-6 text-xs text-stone-500">1-month free trial · 0% commission · Plans from GHS 100/month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-16 max-w-5xl md:mt-24"
        >
          <div className="md:pl-28 lg:pl-40">
            <BrowserStorefront store={store} />
            {store && (
              <a
                href={`https://${store.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 hidden items-center justify-end gap-1 text-xs text-stone-500 hover:text-stone-900 md:flex"
              >
                Live on Shopora · {store.domain}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <div className="relative z-10 -mt-20 flex justify-center md:absolute md:-bottom-12 md:left-4 md:mt-0 md:block xl:-left-4">
            <Phone className="-rotate-[3deg] md:-rotate-[4deg]">
              <SellerHomeScreen storeName={store?.name} />
            </Phone>
          </div>
          {store && (
            <a
              href={`https://${store.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-center gap-1 text-xs text-stone-500 md:hidden"
            >
              Live on Shopora · {store.domain}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </motion.div>
      </div>
    </section>
  );
}
