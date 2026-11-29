"use client";

import { useParams } from "next/navigation";
import { CandidateDetail } from "@/components/admin/ops/candidate-detail";

export default function CandidateRoute() {
  const { ref } = useParams<{ ref: string }>();

  return <CandidateDetail key={ref} publicRef={ref} />;
}
