import type { Metadata } from "next";
import { ShortlistsPage } from "@/components/workspace/shortlists-page";

export const metadata: Metadata = { title: "Shortlists" };

export default function ShortlistsRoute() {
  return <ShortlistsPage />;
}
