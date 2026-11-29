"use client";

import { useParams } from "next/navigation";
import { ShortlistDetail } from "@/components/workspace/shortlist-detail";

export default function ShortlistRoute() {
  const { id } = useParams<{ id: string }>();

  return <ShortlistDetail key={id} id={id} />;
}
