"use client";

import { useParams } from "next/navigation";
import { TeamDetail } from "@/components/admin/ops/team-detail";

export default function TeamMemberRoute() {
  const { id } = useParams<{ id: string }>();

  return <TeamDetail key={id} id={id} />;
}
