import type { Metadata } from "next";
import { UnlockedList } from "@/components/unlocked/unlocked-list";

export const metadata: Metadata = { title: "Unlocked CVs" };

export default function UnlockedRoute() {
  return <UnlockedList />;
}
