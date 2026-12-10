import type { Metadata } from "next";
import { SavedSearches } from "@/components/workspace/saved-searches";

export const metadata: Metadata = { title: "Saved searches" };

export default function SavedSearchesRoute() {
  return <SavedSearches />;
}
