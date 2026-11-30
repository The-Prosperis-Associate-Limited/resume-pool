import type { Metadata } from "next";
import { PRIVATE_METADATA } from "@/lib/seo";
import { ClientShell } from "./_components/client-shell";

export const metadata: Metadata = PRIVATE_METADATA;

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}
