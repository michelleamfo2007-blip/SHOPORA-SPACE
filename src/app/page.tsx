import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { MarqueeStrip } from "@/components/marketing/marquee-strip";
import { Features } from "@/components/marketing/features";
import { AppShowcase } from "@/components/marketing/app-showcase";
import { Payments } from "@/components/marketing/payments";
import { Pricing } from "@/components/marketing/pricing";
import { Footer } from "@/components/marketing/footer";
import { PlatformAnalyticsTracker } from "@/components/marketing/PlatformAnalyticsTracker";
import { getFeaturedStorefront } from "@/lib/featured-storefront";
import { christmasSeasonIsLive } from "@/lib/christmas-season";
import { FestiveLandingRibbon } from "@/components/marketing/FestiveLandingRibbon";

export const revalidate = 300;

export default async function Home() {
  const featuredStore = await getFeaturedStorefront();
  const festive = christmasSeasonIsLive();

  return (
    <div
      className={`min-h-screen text-[#12100e] lining-nums selection:text-white ${
        festive ? "bg-[#f4f0e8] selection:bg-[#1b4332]" : "bg-[#f6f2ea] selection:bg-[#12100e]"
      }`}
    >
      <PlatformAnalyticsTracker />
      <FestiveLandingRibbon show={festive} />
      <Navbar festive={festive} />

      <main>
        <Hero store={featuredStore} festive={festive} />
        <MarqueeStrip festive={festive} />
        <Features />
        <AppShowcase />
        <Payments />
        <Pricing />
      </main>

      <Footer festive={festive} />
    </div>
  );
}
