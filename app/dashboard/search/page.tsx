import type { Metadata } from "next";
import { PoolSearchPage } from "@/components/pool/pool-pages";

export const metadata: Metadata = { title: "Search talent" };

export default function SearchTalentPage() {
  return (
    <PoolSearchPage
      title="Search talent"
      visuallyHidden
      lead="Previews are anonymised. Unlock a CV to see the name, contact details and full CV."
    />
  );
}
