import type { Metadata } from "next";
import { CompanyMessages } from "@/components/messages/company-messages";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesRoute() {
  return <CompanyMessages threadId={null} />;
}
