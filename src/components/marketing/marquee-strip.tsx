const items = [
  "MTN MoMo",
  "Telecel Cash",
  "AT Money",
  "Bank transfer",
  "0% commission",
  "Delivery across Accra",
  "iOS & Android app",
  "Record WhatsApp orders",
]

const festiveItems = [
  "Christmas storefront styling",
  "Festive product grids",
  "Gift-season checkout",
  "Demo products to preview your shop",
  "MoMo & bank pay",
  "0% commission",
  "Accra delivery",
  "Start with a free month",
]

export function MarqueeStrip({ festive = false }: { festive?: boolean }) {
  const line = festive ? festiveItems : items
  return (
    <section
      aria-label="What Shopora includes"
      className={`overflow-hidden border-y py-6 ${festive ? "border-[#1b4332]/15 bg-[#1b4332]/[0.04]" : "border-stone-900/10"}`}
    >
      <div className="flex w-max animate-marquee motion-reduce:animate-none">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {line.map((text) => (
              <span
                key={text}
                className={`flex items-center whitespace-nowrap font-display text-2xl italic md:text-3xl ${
                  festive ? "text-[#1b4332]" : "text-stone-700"
                }`}
              >
                <span className="px-7 md:px-10">{text}</span>
                <span className={`text-sm not-italic ${festive ? "text-[#d4a017]" : "text-[#b08a5f]"}`}>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
