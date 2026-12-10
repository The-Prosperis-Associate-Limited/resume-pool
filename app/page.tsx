import type { Metadata } from "next";
import { CtaBand } from "@/components/landing/cta-band";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingHeader } from "@/components/landing/landing-header";
import { Pricing } from "@/components/landing/pricing";
import { RolesStrip } from "@/components/landing/roles-strip";
import { SiteFooter } from "@/components/landing/site-footer";
import { getPublicPlans, getPublicStats } from "@/lib/public-data";
import { pageMetadata, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  absoluteTitle: true,
});

export default async function Home() {
  const [plans, stats] = await Promise.all([getPublicPlans(), getPublicStats()]);

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <LandingHeader />
      <main className="flex-1">
        <Hero stats={stats} />
        <RolesStrip pool={stats?.pool ?? null} />
        <HowItWorks reviewHours={stats?.review_target_hours ?? 48} />
        <Features />
        <Pricing plans={plans} />
        <Faq />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}
