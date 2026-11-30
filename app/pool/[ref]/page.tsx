import type { Metadata } from "next";
import { PoolPreviewPage } from "@/components/pool/pool-pages";

export const metadata: Metadata = {
  title: "Anonymised profile · CVplace",
  robots: { index: false, follow: true },
};

export default function PoolPreviewRoute() {
  return <PoolPreviewPage basePath="/pool" />;
}
