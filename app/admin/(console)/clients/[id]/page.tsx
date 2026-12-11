"use client";

import { useParams } from "next/navigation";
import { ClientDetail } from "@/components/admin/ops/client-detail";

export default function ClientRoute() {
  const { id } = useParams<{ id: string }>();

  return <ClientDetail key={id} id={id} />;
}
