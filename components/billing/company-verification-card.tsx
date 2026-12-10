"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Building2, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { CodeStep } from "@/components/auth/code-step";
import { FormInput } from "@/components/form/form-input";
import { CompanyArt } from "@/components/illustrations/auth-art";
import { Swap } from "@/components/motion/motion-primitives";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { emailOnlySchema, type EmailOnlyValues } from "@/schemas/auth";

// Free mail proves a mailbox, not a company, so the server refuses it; this is only the first line of that.
const FREE_MAIL = /@(gmail|googlemail|yahoo|ymail|outlook|hotmail|live|icloud|aol|proton(mail)?)\./i;

export const CompanyVerificationCard = function ({ companyName }: { companyName: string }) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [failures, setFailures] = useState(0);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EmailOnlyValues>({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: "" } });

  const send = useSubmitData<EmailOnlyValues>({
    url: API_ENDPOINTS.client.sendCompanyCode,
    skipRefetch: true,
    onSuccessMessage: "Code sent",
    onSuccess: () => setSentAt(Date.now()),
  });

  const verify = useSubmitData<{ code: string }>({
    url: API_ENDPOINTS.client.verifyCompanyCode,
    onSuccessMessage: "Your company is verified",
    onError: () => setFailures((count) => count + 1),
  });

  const submitEmail = handleSubmit(({ email }) => {
    if (FREE_MAIL.test(email)) {
      setError("email", { message: "Use your company's own domain. Free email can't verify a company." });
      return;
    }
    send.mutate({ email }, { onSuccess: () => setSentTo(email) });
  });

  return (
    <section className="overflow-hidden rounded-[18px] border bg-white shadow-xs">
      <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-6">
        <div className="min-w-0">
          <p className="text-brand-700 flex items-center gap-2 text-xs font-bold tracking-[0.08em] uppercase">
            <Building2 className="size-4" /> Step 1 of 2
          </p>
          <h2 className="mt-1.5 text-lg font-extrabold tracking-tight">Verify {companyName}</h2>
          <p className="text-muted-foreground mt-1 max-w-lg text-sm">
            Before you can subscribe, confirm you work at the company. We&apos;ll send a 6-digit code to an address at
            your company&apos;s domain. Candidates share their contact details with verified companies only.
          </p>

          <div className="mt-5 max-w-md">
            <Swap swapKey={sentTo ? "code" : "email"}>
              {sentTo ? (
                <div className="grid gap-3">
                  <p className="text-sm">
                    Enter the code we sent to <b className="break-words">{sentTo}</b>.
                  </p>
                  <CodeStep
                    codeSentAt={sentAt}
                    failures={failures}
                    isVerifying={verify.isPending}
                    isResending={send.isPending}
                    submitLabel="Verify company"
                    onVerify={(code) => verify.mutate({ code })}
                    onResend={() => send.mutate({ email: sentTo })}
                    secondaryAction={
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => setSentTo(null)}
                      >
                        <ArrowLeft /> Use a different address
                      </Button>
                    }
                  />
                </div>
              ) : (
                <form noValidate onSubmit={submitEmail} className="grid gap-3">
                  <FormInput<EmailOnlyValues>
                    control={control}
                    errors={errors}
                    name="email"
                    type="email"
                    label="Company email"
                    placeholder="you@yourcompany.com"
                    icon={Mail}
                    autoComplete="email"
                  />
                  <Button type="submit" isLoading={send.isPending} className="h-10.5 w-full sm:w-fit">
                    Send code
                  </Button>
                </form>
              )}
            </Swap>
          </div>
        </div>
        <CompanyArt className="hidden h-32 w-44 sm:block" />
      </div>
    </section>
  );
};
