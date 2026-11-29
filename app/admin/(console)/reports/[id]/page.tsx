"use client";

import { useParams } from "next/navigation";
import { ReportDetail } from "@/components/admin/ops/report-detail";

export default function ReportRoute() {
  const { id } = useParams<{ id: string }>();

  return <ReportDetail key={id} id={id} />;
}
