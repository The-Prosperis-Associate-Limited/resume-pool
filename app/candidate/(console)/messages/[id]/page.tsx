"use client";

import { useParams } from "next/navigation";
import { CandidateMessages } from "@/components/messages/candidate-messages";

export default function CandidateThreadRoute() {
  const { id } = useParams<{ id: string }>();

  return <CandidateMessages threadId={id} />;
}
