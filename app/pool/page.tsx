import type { Metadata } from "next";
import { PoolSearchPage } from "@/components/pool/pool-pages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/pool",
  title: "Browse talent",
  description:
    "Search anonymised, reviewed CVs from Nigerian professionals for free. Unlock a CV to see the name, contact details and full CV.",
});

export default function PoolPage() {
  return (
    <PoolSearchPage
      title="Browse talent"
      lead="Every profile is reviewed by Prosperis. Previews are anonymised. Unlock a CV to see the name, contact details and full CV."
    />
  );
}
