import type { Metadata } from "next";
import { UnlockedCvRoute } from "@/components/unlocked/unlocked-cv";

export const metadata: Metadata = { title: "Unlocked CV" };

export default function UnlockedCvPage() {
  return <UnlockedCvRoute />;
}
