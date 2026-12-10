import type { Metadata } from "next";
import { PoolPreviewPage } from "@/components/pool/pool-pages";

export const metadata: Metadata = { title: "Anonymised profile" };

export default function SearchPreviewRoute() {
  return <PoolPreviewPage basePath="/dashboard/search" />;
}
