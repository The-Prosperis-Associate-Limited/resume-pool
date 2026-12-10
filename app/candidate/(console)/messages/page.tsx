import type { Metadata } from "next";
import { CandidateMessages } from "@/components/messages/candidate-messages";

export const metadata: Metadata = { title: "Messages" };

export default function CandidateMessagesRoute() {
  return <CandidateMessages threadId={null} />;
}
