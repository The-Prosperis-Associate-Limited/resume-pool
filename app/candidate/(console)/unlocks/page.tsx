import type { Metadata } from "next";
import { UnlocksPage } from "@/components/candidate/unlocks-page";

export const metadata: Metadata = { title: "Who unlocked you" };

export default function CandidateUnlocksRoute() {
  return <UnlocksPage />;
}
