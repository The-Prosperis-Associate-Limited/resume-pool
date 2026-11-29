import type { Metadata } from "next";
import { CtaBand } from "@/components/landing/cta-band";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingHeader } from "@/components/landing/landing-header";
import { Pricing } from "@/components/landing/pricing";
import { RolesStrip } from "@/components/landing/roles-strip";
import { SiteFooter } from "@/components/landing/site-footer";
import { getPublicPlans, getPublicStats } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "CVplace by Prosperis: hire from reviewed CVs",
  description:
    "Browse anonymised, reviewed CVs from Nigerian professionals for free. Subscribe to unlock full CVs and contact details, without posting a job.",
};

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
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}
