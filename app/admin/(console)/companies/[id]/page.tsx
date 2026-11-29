"use client";

import { useParams } from "next/navigation";
import { CompanyDetail } from "@/components/admin/ops/company-detail";

export default function CompanyRoute() {
  const { id } = useParams<{ id: string }>();

  return <CompanyDetail key={id} id={id} />;
}
