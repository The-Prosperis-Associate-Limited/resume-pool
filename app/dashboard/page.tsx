import type { Metadata } from "next";
import { ClientHome } from "@/components/workspace/home/client-home";

export const metadata: Metadata = { title: "Overview" };

export default function ClientHomePage() {
  return <ClientHome />;
}
