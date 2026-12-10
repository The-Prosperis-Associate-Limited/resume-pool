"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Crown, Download, FileJson, KeyRound, Lock, ShieldCheck, Trash2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { Notice } from "@/components/shared/notice";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDataExport } from "@/hooks/use-data-export";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { clearAuthCookies, getSessionType, setAuthCookies } from "@/lib/authService";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import {
  changePasswordSchema,
  deleteAccountSchema,
  type ChangePasswordValues,
  type DeleteAccountValues,
} from "@/schemas/auth";
import type { AuthTokens, SessionUser } from "@/types/auth";
import type { APIResponse } from "@/types/response";
import type { Team } from "@/types/workspace";

export const ChangePassword = function ({ inCard = false }: { inCard?: boolean }) {
  const { control, handleSubmit, reset, formState } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: "", new_password: "", confirm_password: "" },
  });
  const update = useSubmitData<ChangePasswordValues, APIResponse<{ token: AuthTokens }>>({
    url: API_ENDPOINTS.auth.updatePassword,
    method: "put",
    getBody: ({ current_password, new_password }) => ({ current_password, new_password }),
    onSuccessMessage: "Password updated. Other devices have been signed out.",
    onSuccess: (response) => {
      const role = getSessionType();
      if (role) setAuthCookies({ token: response.data.token, role });
      reset();
    },
  });

  return (
    <form onSubmit={handleSubmit((values) => update.mutate(values))} className="grid gap-3" noValidate>
      <FormInput<ChangePasswordValues>
        control={control}
        errors={formState.errors}
        name="current_password"
        type="password"
        label="Current password"
        autoComplete="current-password"
        icon={Lock}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <FormInput<ChangePasswordValues>
          control={control}
          errors={formState.errors}
          name="new_password"
          type="password"
          label="New password"
          autoComplete="new-password"
          hint="8+ characters with a letter and a number"
          icon={KeyRound}
        />
        <FormInput<ChangePasswordValues>
          control={control}
          errors={formState.errors}
          name="confirm_password"
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          icon={KeyRound}
        />
      </div>
      <div
        className={cn(
          "flex",
          inCard && "border-line-2 -mx-5 mt-2 -mb-5 justify-end rounded-b-[18px] border-t bg-slate-50/60 px-5 py-3.5",
        )}
      >
        <Button type="submit" isLoading={update.isPending}>
          Update password
        </Button>
      </div>
    </form>
  );
};

const DELETE_COPY = {
  CANDIDATE: {
    summary:
      "Your profile leaves the pool at once, and we delete your CV, photo, details and messages. Companies that unlocked your CV can no longer open it. This can't be undone.",
    dialog:
      "Everything goes: your profile, CV, photo, messages and the list of who unlocked you. You can sign up again later, but you'd start from scratch and go through review again.",
  },
  CLIENT: {
    summary:
      "We delete your name, contact details, saved searches and sign-in. Your company's plans, payment records, unlocks, shortlists and messages stay with the company, without your name on them. This can't be undone.",
    dialog:
      "You're signed out everywhere and can't get back in. Your teammates keep the workspace, and payment records stay with the company as financial records.",
  },
} as const;

type DeletableRole = keyof typeof DELETE_COPY;

const DeleteAccount = function ({ user, role }: { user: SessionUser; role: DeletableRole }) {
  const [open, setOpen] = useState(false);
  const { control, handleSubmit, formState, reset } = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema(user.has_password)),
    defaultValues: { password: "", confirm: "" },
  });
  const remove = useSubmitData<DeleteAccountValues>({
    url: role === "CANDIDATE" ? API_ENDPOINTS.candidate.account : API_ENDPOINTS.client.account,
    method: "delete",
    getBody: (values) => ({ data: values }),
    skipRefetch: true,
    onSuccessMessage: "Your account has been deleted",
    onSuccess: () => {
      clearAuthCookies();
      // A full load, so no query cached for the deleted account survives into the next session.
      window.location.href = window.location.origin;
    },
  });

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-sm">{DELETE_COPY[role].summary}</p>
        <Button variant="destructive" className="shrink-0" onClick={() => setOpen(true)}>
          <Trash2 /> Delete account
        </Button>
      </div>
      <AppDialog
        isOpen={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) reset();
        }}
        title="Delete your account for good?"
        description={DELETE_COPY[role].dialog}
        isSubmitting={remove.isPending}
        primaryAction={{
          label: "Delete my account",
          form: "delete-account",
          isLoading: remove.isPending,
          variant: "destructive",
        }}
      >
        <form
          id="delete-account"
          onSubmit={handleSubmit((values) => remove.mutate(values))}
          className="grid gap-3"
          noValidate
        >
          {user.has_password && (
            <FormInput<DeleteAccountValues>
              control={control}
              errors={formState.errors}
              name="password"
              type="password"
              label="Your password"
              autoComplete="current-password"
              icon={Lock}
            />
          )}
          <FormInput<DeleteAccountValues>
            control={control}
            errors={formState.errors}
            name="confirm"
            label={
              <>
                Type <b>DELETE</b> to confirm
              </>
            }
            autoComplete="off"
          />
        </form>
      </AppDialog>
    </>
  );
};

const ClientDeleteAccount = function ({ user }: { user: SessionUser }) {
  const { data } = useGetData<APIResponse<Team>>({ url: API_ENDPOINTS.client.team, staleTime: 0 });
  const team = data?.data;

  if (!team) return <Skeleton className="h-12 rounded-xl" />;

  const you = team.members.find((member) => member.is_you);
  if (you?.role === "OWNER" && team.members.length > 1) {
    return (
      <Notice tone="warning">
        <span className="inline-flex items-center gap-1 font-semibold">
          <Crown className="size-3.5" /> You own your company&apos;s account.
        </span>{" "}
        Make a teammate the owner on the{" "}
        <Link href="/dashboard/team" className="font-semibold underline">
          Team
        </Link>{" "}
        page first, so someone can still manage the team and billing. Then you can delete your account.
      </Notice>
    );
  }

  return <DeleteAccount user={user} role="CLIENT" />;
};

const DownloadData = function ({ role }: { role: DeletableRole }) {
  const { download, isExporting } = useDataExport(
    role === "CANDIDATE" ? API_ENDPOINTS.candidate.exportData : API_ENDPOINTS.client.exportData,
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted-foreground text-sm">
        A copy of the personal data we hold about you, as a JSON file: your account,{" "}
        {role === "CANDIDATE"
          ? "profile, consent record, messages and which companies unlocked your CV"
          : "the messages you sent, shortlists you built, and the unlocks and payments you submitted"}
        . Our{" "}
        <Link href="/privacy" className="text-primary font-semibold hover:underline">
          Privacy Policy
        </Link>{" "}
        explains your other rights.
      </p>
      <Button variant="outline" className="shrink-0" onClick={download} isLoading={isExporting}>
        <Download /> Download my data
      </Button>
    </div>
  );
};

interface SectionProps {
  icon: LucideIcon;
  title: string;
  sub?: React.ReactNode;
  danger?: boolean;
  children: React.ReactNode;
}

const Section = function ({ icon: Icon, title, sub, danger, children }: SectionProps) {
  return (
    <StaggerItem className={cn("rounded-[18px] border bg-white shadow-xs", danger && "border-destructive/25")}>
      <div className={cn("border-line-2 flex items-start gap-3 border-b px-5 py-4", danger && "border-destructive/15")}>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-[10px]",
            danger ? "bg-danger-50 text-destructive" : "bg-brand-50 text-primary",
          )}
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 className={cn("text-[15px] font-bold", danger && "text-destructive")}>{title}</h2>
          {sub && <p className="text-muted-foreground mt-0.5 text-[12.5px]">{sub}</p>}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </StaggerItem>
  );
};

export const AccountSettings = function () {
  const { user } = useSession();

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader title="Settings" description="Your sign-in and your account." />

      {!user ? (
        <>
          <Skeleton className="h-52 rounded-[18px]" />
          <Skeleton className="h-36 rounded-[18px]" />
        </>
      ) : (
        <Stagger step={0.07} className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <Section
            icon={ShieldCheck}
            title="Sign-in"
            sub={
              <>
                Signed in as <b className="text-ink-2 break-words">{user.email}</b>
                {user.authProvider === "GOOGLE" ? " with Google" : ""}.
              </>
            }
          >
            {user.has_password ? (
              <ChangePassword inCard />
            ) : (
              <Notice tone="brand">
                You sign in with Google, so there&apos;s no password to change here. Manage it in your Google account.
              </Notice>
            )}
          </Section>

          {(user.role === "CANDIDATE" || user.role === "CLIENT") && (
            <>
              <Section icon={FileJson} title="Your data" sub="Download everything we hold about you.">
                <DownloadData role={user.role} />
              </Section>
              <Section icon={Trash2} title="Danger zone" sub="Deleting your account can't be undone." danger>
                {user.role === "CANDIDATE" ? (
                  <DeleteAccount user={user} role="CANDIDATE" />
                ) : (
                  <ClientDeleteAccount user={user} />
                )}
              </Section>
            </>
          )}
        </Stagger>
      )}
    </div>
  );
};
