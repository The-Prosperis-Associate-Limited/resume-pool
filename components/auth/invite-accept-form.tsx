"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { InviteArt } from "@/components/illustrations/empty-art";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useStartSession } from "@/hooks/use-start-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { inviteAcceptSchema, type InviteAcceptValues } from "@/schemas/workspace";
import type { AuthSession } from "@/types/auth";
import type { APIResponse } from "@/types/response";
import type { InviteLookup } from "@/types/workspace";
import { AuthHeading, AuthShell } from "./auth-shell";
import { PasswordMeter } from "./password-meter";

const TermsLabel = () => (
  <>
    I agree to the{" "}
    <Link className="text-primary font-semibold hover:underline" href="/terms" target="_blank">
      Terms
    </Link>{" "}
    and{" "}
    <Link className="text-primary font-semibold hover:underline" href="/privacy" target="_blank">
      Privacy Policy
    </Link>
    .
  </>
);

const AcceptForm = function ({ token, invite }: { token: string; invite: InviteLookup }) {
  const startSession = useStartSession();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteAcceptValues>({
    resolver: zodResolver(inviteAcceptSchema),
    defaultValues: { first_name: "", last_name: "", phone_no: "", password: "", accepted_terms: false },
  });
  const password = useWatch({ control, name: "password" });
  const accept = useSubmitData<InviteAcceptValues, APIResponse<AuthSession>>({
    url: API_ENDPOINTS.auth.acceptInvite(token),
    skipAuth: true,
    skipRefetch: true,
    onSuccessMessage: `Welcome to ${invite.company_name}`,
    onSuccess: ({ data }) => startSession(data),
  });

  return (
    <form onSubmit={handleSubmit((values) => accept.mutate(values))} className="grid gap-4" noValidate>
      <div className="bg-page rounded-xl border px-3.5 py-3 text-sm">
        <p className="text-muted-foreground text-xs font-semibold">Your work email</p>
        <p className="truncate font-bold">{invite.email}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput<InviteAcceptValues>
          control={control}
          errors={errors}
          name="first_name"
          label="First name"
          autoComplete="given-name"
        />
        <FormInput<InviteAcceptValues>
          control={control}
          errors={errors}
          name="last_name"
          label="Last name"
          autoComplete="family-name"
        />
      </div>
      <FormInput<InviteAcceptValues>
        control={control}
        errors={errors}
        name="phone_no"
        type="tel"
        label="Phone number"
        autoComplete="tel"
      />
      <FormInput<InviteAcceptValues>
        control={control}
        errors={errors}
        name="password"
        type="password"
        label="Create a password"
        autoComplete="new-password"
        hint={<PasswordMeter password={password ?? ""} />}
      />
      <FormInput<InviteAcceptValues>
        control={control}
        errors={errors}
        name="accepted_terms"
        type="checkbox"
        label={<TermsLabel />}
      />
      <Button type="submit" isLoading={accept.isPending} className="h-12 w-full rounded-xl text-[15px] font-semibold">
        Join {invite.company_name} <ArrowRight />
      </Button>
    </form>
  );
};

export const InviteAcceptForm = function ({ token }: { token: string }) {
  const { data, error } = useGetData<APIResponse<InviteLookup>>({
    url: API_ENDPOINTS.auth.invite(token),
    skipAuth: true,
    silentErrors: true,
    retry: false,
  });
  const invite = data?.data;

  return (
    <AuthShell art="signup-client">
      {error ? (
        <div className="grid justify-items-start gap-3">
          <InviteArt className="size-28" />
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">This invite has expired</h1>
          <p className="text-muted-foreground">
            Invite links work once and for 7 days. Ask whoever invited you to send a new one.
          </p>
          <Button asChild variant="outline" className="mt-2 rounded-xl">
            <Link href="/auth/signin">Go to sign in</Link>
          </Button>
        </div>
      ) : !invite ? (
        <div className="grid gap-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : (
        <>
          <AuthHeading
            icon={<InviteArt className="mb-2 h-20 w-28" />}
            title={`Join ${invite.company_name}`}
            lead={
              <>
                {invite.invited_by ? `${invite.invited_by} invited you` : "You've been invited"} to search, shortlist
                and message candidates on Resume Pool. The link works until {formatDate(invite.expires_at)}.
              </>
            }
          />
          <AcceptForm token={token} invite={invite} />
        </>
      )}
    </AuthShell>
  );
};
