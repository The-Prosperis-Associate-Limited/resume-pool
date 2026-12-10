"use client";

import { Ban, FileCheck2, PauseCircle, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { canWrite, REPORT_STATUS } from "@/lib/admin-ops";
import { formatDate, formatDateTime } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { AdminCandidateDetail } from "@/types/admin-ops";
import type { APIResponse } from "@/types/response";
import { BackLink, COLUMN, DETAIL_GRID, DetailHero, FactRows, Section } from "./list-controls";
import { ReasonDialog } from "./reason-dialog";

const STATUS_WORD: Record<string, string> = {
  UNSUBMITTED: "Not submitted",
  PENDING: "In review",
  LIVE: "Live",
  REJECTED: "Needs changes",
  PAUSED: "Paused",
  HIRED: "Hired",
  REMOVED: "Removed",
};

export const CandidateDetail = function ({ publicRef }: { publicRef: string }) {
  const { user } = useSession();
  const router = useRouter();
  const [dialog, setDialog] = useState<"PAUSE" | "REMOVE" | null>(null);
  const [erasing, setErasing] = useState(false);
  const { data, error } = useGetData<APIResponse<AdminCandidateDetail>>({
    url: API_ENDPOINTS.admin.candidate(publicRef),
    staleTime: 0,
    silentErrors: true,
    retry: false,
  });
  const detail = data?.data;

  const moderate = useSubmitData<{ action: "PAUSE" | "REMOVE"; reason: string }>({
    url: API_ENDPOINTS.admin.moderateCandidate(publicRef),
    onSuccessMessage:
      dialog === "REMOVE"
        ? "Profile removed. The candidate has been told why."
        : "Profile paused. The candidate has been told why.",
    onSuccess: () => setDialog(null),
  });

  const erase = useSubmitData<{ reason: string }>({
    url: API_ENDPOINTS.admin.candidate(publicRef),
    method: "delete",
    getBody: (body) => ({ data: body }),
    skipRefetch: true,
    onSuccessMessage: "Account deleted. The candidate has been emailed.",
    onSuccess: () => router.replace("/admin/candidates"),
  });

  const back = <BackLink href="/admin/candidates" label="Candidates" />;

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
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const { candidate } = detail;
  const allowed = canWrite(user, "candidates");
  const removable = candidate.status !== "REMOVED" && candidate.status !== "UNSUBMITTED";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {back}
      <DetailHero
        avatar={<InitialsAvatar name={candidate.name ?? candidate.email} src={candidate.photo_url} size="lg" round />}
        title={candidate.name ?? candidate.email}
        badge={<StatusBadge status={candidate.status} />}
        sub={[candidate.public_ref, candidate.headline, candidate.location].filter(Boolean).join(" · ")}
        facts={[
          ["Unlocked by", `${detail.unlocks.total} compan${detail.unlocks.total === 1 ? "y" : "ies"}`],
          ["Joined", formatDate(candidate.joined_at)],
          ["Live since", candidate.live_since ? formatDate(candidate.live_since) : "–"],
          ["Last active", candidate.last_active_at ? formatDate(candidate.last_active_at) : "–"],
        ]}
      />

      <div className={DETAIL_GRID}>
        <div className={COLUMN}>
          <Section title="Details">
            <FactRows
              rows={[
                ["Email", candidate.email],
                ["Phone", candidate.phone_no ?? "–"],
                ["Location", candidate.location ?? "–"],
                ["Target roles", candidate.target_roles.join(", ") || "–"],
                ["Submitted", formatDateTime(candidate.submitted_at)],
                ["Live since", formatDateTime(candidate.live_since)],
                ["CV", candidate.has_cv ? "Uploaded or built" : "None yet"],
              ]}
            />
          </Section>

          <Section title="History" description="Every status change, newest first">
            {detail.events.length === 0 ? (
              <p className="text-muted-foreground text-sm">No status changes yet.</p>
            ) : (
              <ol className="before:bg-line-2 relative grid grid-cols-[minmax(0,1fr)] gap-3 pl-5 before:absolute before:inset-y-1.5 before:left-1 before:w-0.5 before:rounded-full">
                {detail.events.map((event) => (
                  <li key={event.id} className="relative text-[13px]">
                    <span className="ring-primary absolute top-1 -left-5 size-2.5 rounded-full bg-white ring-2 ring-inset" />
                    <p className="font-bold">
                      {STATUS_WORD[event.from]} → {STATUS_WORD[event.to]}{" "}
                      <span className="text-muted-foreground text-xs font-normal">· {formatDateTime(event.at)}</span>
                    </p>
                    {event.reason && (
                      <p className="text-muted-foreground text-xs whitespace-pre-line">{event.reason}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </div>

        <div className={COLUMN}>
          {(candidate.status === "PENDING" || (allowed && candidate.status === "LIVE")) && (
            <Section title="Actions">
              <div className="grid gap-2">
                {candidate.status === "PENDING" && (
                  <Button asChild>
                    <Link href={`/admin/reviews/${candidate.id}`}>
                      <FileCheck2 /> Open in CV review
                    </Link>
                  </Button>
                )}
                {allowed && candidate.status === "LIVE" && (
                  <Button variant="secondary" onClick={() => setDialog("PAUSE")}>
                    <PauseCircle /> Pause profile
                  </Button>
                )}
              </div>
            </Section>
          )}

          <Section
            title="Unlocked by"
            description={`${detail.unlocks.total} compan${detail.unlocks.total === 1 ? "y" : "ies"} in all`}
          >
            {detail.unlocks.recent.length === 0 ? (
              <p className="text-muted-foreground text-sm">No company has unlocked this CV.</p>
            ) : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5 text-[13px]">
                {detail.unlocks.recent.map((unlock) => (
                  <li key={`${unlock.company.id}-${unlock.unlocked_at}`} className="flex items-center gap-2.5">
                    <InitialsAvatar name={unlock.company.name} size="xs" />
                    <Link
                      href={`/admin/companies/${unlock.company.id}`}
                      className="min-w-0 flex-1 truncate font-semibold hover:underline"
                    >
                      {unlock.company.name}
                    </Link>
                    <span className="text-muted-foreground shrink-0 text-xs">{formatDate(unlock.unlocked_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {detail.reports.length > 0 && (
            <Section title="Reports">
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
                {detail.reports.map((report) => (
                  <li key={report.id}>
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="hover:bg-page -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-[13px]"
                    >
                      <span className="min-w-0 truncate">
                        {report.reason_label}
                        {report.company ? ` · ${report.company.name}` : ""}
                      </span>
                      <StatusBadge kind="custom" style={REPORT_STATUS[report.status]} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {allowed && (
            <Section title="Danger zone" className="border-destructive/25">
              <div className="grid gap-2">
                {removable && (
                  <Button variant="destructive" onClick={() => setDialog("REMOVE")}>
                    <Ban /> Remove from pool
                  </Button>
                )}
                <Button variant="danger" onClick={() => setErasing(true)}>
                  <Trash2 /> Delete account
                </Button>
              </div>
            </Section>
          )}
        </div>
      </div>

      <ReasonDialog
        isOpen={!!dialog}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog === "REMOVE" ? "Remove this profile from the pool?" : "Pause this profile?"}
        description={
          dialog === "REMOVE"
            ? "Final. It leaves search for good and companies that unlocked it can no longer open the CV. The candidate is emailed your reason."
            : "It leaves search now. The candidate is emailed your reason and can unpause once it's fixed."
        }
        label="Reason the candidate will read"
        placeholder="e.g. Two clients couldn't reach you on the number listed. Update it, then unpause."
        confirmLabel={dialog === "REMOVE" ? "Remove profile" : "Pause profile"}
        destructive={dialog === "REMOVE"}
        isSubmitting={moderate.isPending}
        onConfirm={(reason) => dialog && moderate.mutate({ action: dialog, reason })}
      />

      <ReasonDialog
        isOpen={erasing}
        onOpenChange={setErasing}
        title={`Delete ${candidate.name ?? "this candidate"}'s account?`}
        description="For an erasure request that reached support. The profile, CV, photo, messages and sign-in are deleted for good, and the candidate is emailed. Only the reference and your reason are kept, in the deletions log."
        label="Reason for the log"
        placeholder="e.g. Asked by email on 30 Nov to delete everything; identity confirmed from the account address."
        confirmLabel="Delete account"
        destructive
        isSubmitting={erase.isPending}
        onConfirm={(reason) => erase.mutate({ reason })}
      />
    </div>
  );
};
