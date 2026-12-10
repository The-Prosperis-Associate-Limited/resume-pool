import type { Metadata } from "next";
import { TeamPage } from "@/components/workspace/team-page";

export const metadata: Metadata = { title: "Team" };

export default function TeamRoute() {
  return <TeamPage />;
}
