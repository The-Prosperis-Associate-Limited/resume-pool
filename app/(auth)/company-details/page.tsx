import type { Metadata } from "next";
import { Suspense } from "react";
import { CompanyDetailsForm } from "@/components/auth/company-details-form";

export const metadata: Metadata = { title: "Company details" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <CompanyDetailsForm />
    </Suspense>
  );
}
