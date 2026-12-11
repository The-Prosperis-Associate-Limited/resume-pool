"use client";

import { Bookmark, Building2, LockOpen, MessagesSquare, NotebookPen, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StackedBars } from "@/components/charts/stacked-bars";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ACCOUNT_STATUS, canWrite } from "@/lib/admin-ops";
import { formatDate, formatDateTime } from "@/lib/billing";
import { formatCount, relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminClientDetail } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero, FactRows, Section } from "./list-controls";
import { ReasonDialog } from "./reason-dialog";

const UsageCard = function ({ detail }: { detail: AdminClientDetail }) {
  const tiles: [typeof LockOpen, string, number][] = [
    [LockOpen, "CVs unlocked", detail.totals.unlocks],
    [Bookmark, "Added to shortlists", detail.totals.shortlisted],
    [Search, "Saved searches", detail.totals.saved_searches],
    [MessagesSquare, "Messages sent", detail.totals.messages],
    [NotebookPen, "Team notes", detail.totals.notes],
  ];
  return (
    <Section title="What they've done" description="All time, as this person">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map(([Icon, label, value]) => (
          <div key={label} className="bg-page rounded-[14px] border p-3">
            <dt className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold">
              <Icon className="text-primary size-3.5 shrink-0" /> {label}
            </dt>
            <dd className="mt-1.5 text-lg leading-none font-extrabold tabular-nums">{formatCount(value)}</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="mb-2 text-[13px] font-bold">Unlocks per week</p>
        <StackedBars
          height={140}
          tickEvery={3}
          labels={detail.weekly.map((week) => formatDate(week.week_start, false))}
          series={[{ name: "Unlocks", color: "var(--chart-1)", values: detail.weekly.map((week) => week.unlocks) }]}
          ariaLabel="CVs this person unlocked each week over the last 12 weeks"
        />
      </div>
    </Section>
  );
};

const RecentUnlocks = function ({ detail }: { detail: AdminClientDetail }) {
  return (
    <Section title="Recent unlocks" description="The last CVs this person opened">
      {detail.recent_unlocks.length === 0 ? (
        <p className="text-muted-foreground text-[13px]">They haven&apos;t unlocked a CV yet.</p>
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)]">
          {detail.recent_unlocks.map((unlock) =>
            unlock.candidate ? (
              <li key={unlock.id}>
                <Link
                  href={`/admin/candidates/${unlock.candidate.public_ref}`}
                  className="hover:bg-page -mx-2 flex items-center gap-3 rounded-[10px] px-2 py-2 text-[13px] transition-colors"
                >
                  <span className="text-ink-2 shrink-0 font-mono text-[11.5px] font-semibold">
                    {unlock.candidate.public_ref}
                  </span>
                  <span className="text-muted-foreground min-w-0 flex-1 truncate">{unlock.candidate.headline}</span>
                  <span className="text-subtle shrink-0 text-xs">{formatDate(unlock.at)}</span>
                </Link>
              </li>
            ) : (
              <li key={unlock.id} className="text-subtle flex justify-between py-2 text-[13px]">
                A deleted candidate <span className="text-xs">{formatDate(unlock.at)}</span>
              </li>
            ),
          )}
        </ul>
      )}
    </Section>
  );
};

const CompanyCard = function ({ detail }: { detail: AdminClientDetail }) {
  const { company } = detail;
  if (!company) {
    return (
      <Section title="Company">
        <p className="text-muted-foreground text-[13px]">
          Signed up with Google and hasn&apos;t given company details yet, so they can&apos;t search the pool.
        </p>
      </Section>
    );
  }
  return (
    <Section
      title={
        <>
          <Building2 className="text-primary" /> Company
        </>
      }
    >
      <Link
        href={`/admin/companies/${company.id}`}
        className="hover:bg-page -mx-2 flex items-center gap-2.5 rounded-[10px] px-2 py-1.5 transition-colors"
      >
        <InitialsAvatar name={company.name} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13.5px] font-bold">{company.name}</span>
          <span className="text-muted-foreground block truncate text-xs">
            {company.verified_domain ?? "Domain not verified"}
          </span>
        </span>
      </Link>
      <FactRows
        rows={[
          ["Their role", detail.client.company_role === "OWNER" ? "Owner" : "Member"],
          ["Team", `${company.members} ${company.members === 1 ? "person" : "people"}`],
          ["Plan", company.plan ? `${company.plan.name} until ${formatDate(company.plan.ends_at)}` : "No active plan"],
          ["Verified", company.verified_at ? formatDate(company.verified_at) : "Not yet"],
        ]}
      />
      {company.suspended_at && (
        <Notice tone="danger">
          Suspended {formatDate(company.suspended_at)}. Nobody on the team can search or unlock.
        </Notice>
      )}
    </Section>
  );
};

export const ClientDetail = function ({ id }: { id: string }) {
  const { user } = useSession();
  const router = useRouter();
  const [erasing, setErasing] = useState(false);
  const { data, error } = useGetData<APIResponse<AdminClientDetail>>({
    url: API_ENDPOINTS.admin.client(id),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;

  const erase = useSubmitData<{ reason: string }>({
    url: API_ENDPOINTS.admin.client(id),
    method: "delete",
    getBody: (body) => ({ data: body }),
    skipRefetch: true,
    onSuccessMessage: "Account deleted. They have been emailed.",
    onSuccess: () => router.replace("/admin/clients"),
  });

  const back = <BackLink href="/admin/clients" label="Clients" />;

  if (error) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {back}
        <Notice tone="danger">{error.message}</Notice>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {back}
        <Skeleton className="h-44 rounded-[22px]" />
        <div className={DETAIL_GRID}>
          <Skeleton className="h-96 rounded-[18px]" />
          <Skeleton className="h-80 rounded-[18px]" />
        </div>
      </div>
    );
  }

  const { client, company } = detail;
  const name = client.name ?? client.email;
  const owner = client.company_role === "OWNER";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {back}
      <DetailHero
        avatar={<InitialsAvatar name={name} size="lg" round />}
        title={name}
        badge={<StatusBadge kind="custom" style={ACCOUNT_STATUS[client.account_status]} />}
        sub={[client.email, company ? `${owner ? "Owner" : "Member"} at ${company.name}` : "No company yet"].join(
          " · ",
        )}
        facts={[
          ["Last signed in", relativeTime(client.last_login)],
          ["Joined", formatDate(client.joined_at)],
          ["Unlocked", formatCount(detail.totals.unlocks)],
          ["Plan", company?.plan?.name ?? "None"],
        ]}
      />

      {!client.email_verified && <Notice tone="warning">They haven&apos;t verified their email address yet.</Notice>}

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <UsageCard detail={detail} />
          <RecentUnlocks detail={detail} />
          <Section title="Account">
            <FactRows
              rows={[
                ["Email", client.email],
                ["Phone", client.phone_no ?? "–"],
                ["Signs in with", client.sign_in === "GOOGLE" ? "Google" : "Email and password"],
                ["Email verified", client.email_verified ? "Yes" : "Not yet"],
                ["Joined", formatDateTime(client.joined_at)],
                ["Last signed in", formatDateTime(client.last_login)],
              ]}
            />
          </Section>
        </div>

        <div className={COLUMN}>
          <CompanyCard detail={detail} />
          {canWrite(user, "companies") && (
            <Section title="Danger zone" description="Emails the client" className="border-destructive/25">
              <p className="text-muted-foreground text-[12.5px]">
                Suspending is done per company, from the company page.
              </p>
              <Button variant="danger" onClick={() => setErasing(true)}>
                <Trash2 /> Delete account
              </Button>
            </Section>
          )}
        </div>
      </div>

      <ReasonDialog
        isOpen={erasing}
        onOpenChange={setErasing}
        title={`Delete ${name}'s account?`}
        description={
          <>
            For an erasure request that reached support. Their name, contact details, saved searches and sign-in are
            deleted for good, and they are emailed. The company keeps its plans, payment records and unlocks.
            {owner && " They own their company, so if it has other members the longest-standing one becomes the owner."}
          </>
        }
        label="Reason for the log"
        placeholder="e.g. Asked by email on 30 Nov to delete their account; they've left the company."
        confirmLabel="Delete account"
        destructive
        isSubmitting={erase.isPending}
        onConfirm={(reason) => erase.mutate({ reason })}
      />
    </div>
  );
};
