import type { Metadata } from "next";
import { PoolPreviewPage } from "@/components/pool/pool-pages";

export const metadata: Metadata = {
  title: "Anonymised profile",
  description: "A reviewed, anonymised CV on CVplace. Subscribe to unlock the full CV and contact details.",
  openGraph: {
    title: "Anonymised profile · CVplace",
    description: "A reviewed, anonymised CV on CVplace. Subscribe to unlock the full CV and contact details.",
    siteName: "CVplace by Prosperis",
    locale: "en_NG",
    type: "website",
  },
  robots: { index: false, follow: true },
};

export default function PoolPreviewRoute() {
  return <PoolPreviewPage basePath="/pool" />;
}
