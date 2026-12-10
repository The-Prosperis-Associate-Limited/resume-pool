import type { Metadata } from "next";
import { CandidateHome } from "@/components/candidate/candidate-home";

export const metadata: Metadata = { title: "Overview" };

export default function CandidateHomePage() {
  return <CandidateHome />;
}
