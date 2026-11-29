"use client";

import { useParams } from "next/navigation";
import { CompanyMessages } from "@/components/messages/company-messages";

export default function ThreadRoute() {
  const { id } = useParams<{ id: string }>();

  return <CompanyMessages threadId={id} />;
}
