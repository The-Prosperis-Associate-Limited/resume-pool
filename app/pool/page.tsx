import type { Metadata } from "next";
import { PoolSearchPage } from "@/components/pool/pool-pages";

export const metadata: Metadata = {
  title: "Browse talent · CVplace",
  description:
    "Search anonymised, reviewed CVs from Nigerian professionals for free. Unlock a CV to see the name, contact details and full CV.",
};

export default function PoolPage() {
  return (
    <PoolSearchPage
      title="Browse talent"
      lead="Every profile is reviewed by Prosperis. Previews are anonymised. Unlock a CV to see the name, contact details and full CV."
    />
  );
}
