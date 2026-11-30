"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Crown, Mail, Send, UserMinus, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { TeamArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { initialsOf } from "@/lib/messaging";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { teamInviteSchema, type TeamInviteValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { Team, TeamInvite, TeamMember } from "@/types/workspace";

const SeatMeter = function ({ seats }: { seats: Team["seats"] }) {
  const full = seats.used >= seats.limit;
  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">Seats</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            {seats.used}
            <span className="text-muted-foreground text-base font-bold"> / {seats.limit}</span>
          </p>
        </div>
        <TeamArt className="h-16 w-24" />
      </div>
      <div className="bg-page mt-3 flex h-2 gap-1 overflow-hidden rounded-full">
        {Array.from({ length: seats.limit }, (_, index) => (
          <motion.span
            key={index}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: index * 0.06, duration: 0.4, ease: EASE_OUT }}
            className={cn(
              "flex-1 origin-left rounded-full",
              index < seats.members ? "bg-primary" : index < seats.used ? "bg-teal-300" : "bg-slate-200",
            )}
          />
        ))}
      </div>
      <p className="text-muted-foreground mt-2.5 text-[13px]">
        {seats.members} member{seats.members === 1 ? "" : "s"}
        {seats.pending ? `, ${seats.pending} invite${seats.pending === 1 ? "" : "s"} pending` : ""}.{" "}
        {full ? "Every seat is taken." : `${seats.limit - seats.used} free.`} Your plan sets the number of seats, and
        the whole team shares one daily unlock allowance.
      </p>
    </div>
  );
};

const MemberRow = function ({ member, canManage }: { member: TeamMember; canManage: boolean }) {
  const [removing, setRemoving] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const name = member.name ?? member.email;
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.teamMember(member.user_id),
    method: "delete",
    onSuccessMessage: `${name} removed`,
    onSuccess: () => setRemoving(false),
  });
  const promote = useSubmitData<void>({
    url: API_ENDPOINTS.client.makeOwner(member.user_id),
    onSuccessMessage: `${name} is now the owner`,
    onSuccess: () => setPromoting(false),
  });

  return (
    <li className="flex items-center gap-3 py-3">
      {member.photo_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary url, not a static asset
        <img src={member.photo_url} alt="" className="size-10 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="bg-primary grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold text-white">
          {initialsOf(name)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="truncate">{name}</span>
          {member.is_you && <span className="text-muted-foreground text-xs font-semibold">You</span>}
          {member.role === "OWNER" && (
            <span className="bg-brand-50 text-brand-700 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold">
              <Crown className="size-3" /> Owner
            </span>
          )}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {member.email} · Joined {formatDate(member.joined_at)}
        </p>
      </div>
      {canManage && member.role !== "OWNER" && (
        <>
          <Button variant="ghost" size="sm" className="shrink-0 rounded-lg" onClick={() => setPromoting(true)}>
            <Crown /> <span className="hidden sm:inline">Make owner</span>
          </Button>
          <ConfirmDialog
            isOpen={promoting}
            onOpenChange={setPromoting}
            title={`Make ${name} the owner?`}
            description="They'll manage the team and billing, and you become a member. Only they can hand ownership back."
            confirmLabel="Make owner"
            icon={Crown}
            iconClassName="text-primary"
            onConfirm={() => promote.mutate()}
            isLoading={promote.isPending}
          />
          <Button variant="ghost" size="sm" className="shrink-0 rounded-lg" onClick={() => setRemoving(true)}>
            <UserMinus /> <span className="hidden sm:inline">Remove</span>
          </Button>
          <ConfirmDialog
            isOpen={removing}
            onOpenChange={setRemoving}
            title={`Remove ${name}?`}
            description="They're signed out at once and lose access to your workspace. Messages they sent and shortlists they built stay with your company."
            confirmLabel="Remove"
            confirmVariant="destructive"
            icon={UserMinus}
            iconClassName="text-destructive"
            onConfirm={() => remove.mutate()}
            isLoading={remove.isPending}
          />
        </>
      )}
    </li>
  );
};

const InviteRow = function ({ invite }: { invite: TeamInvite }) {
  const [revoking, setRevoking] = useState(false);
  const revoke = useSubmitData<void>({
    url: API_ENDPOINTS.client.teamInvite(invite.id),
    method: "delete",
    onSuccessMessage: "Invite withdrawn",
    onSuccess: () => setRevoking(false),
  });

  return (
    <li className="flex items-center gap-3 py-3">
      <span className="bg-page text-muted-foreground grid size-10 shrink-0 place-items-center rounded-full border border-dashed">
        <Mail className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{invite.email}</p>
        <p className="text-muted-foreground flex items-center gap-1 text-xs">
          <Clock className="size-3" /> Invited {formatDate(invite.sent_at)}, expires {formatDate(invite.expires_at)}
        </p>
      </div>
      <Button variant="ghost" size="sm" className="shrink-0 rounded-lg" onClick={() => setRevoking(true)}>
        <X /> <span className="hidden sm:inline">Withdraw</span>
      </Button>
      <ConfirmDialog
        isOpen={revoking}
        onOpenChange={setRevoking}
        title="Withdraw this invite?"
        description={`The link sent to ${invite.email} stops working and the seat is freed.`}
        confirmLabel="Withdraw"
        icon={X}
        iconClassName="text-primary"
        onConfirm={() => revoke.mutate()}
        isLoading={revoke.isPending}
      />
    </li>
  );
};

const InviteForm = function ({ team }: { team: Team }) {
  const { control, handleSubmit, reset, formState } = useForm<TeamInviteValues>({
    resolver: zodResolver(teamInviteSchema),
    defaultValues: { email: "" },
  });
  const invite = useSubmitData<TeamInviteValues>({
    url: API_ENDPOINTS.client.teamInvites,
    onSuccessMessage: "Invite sent",
    onSuccess: () => reset(),
  });
  const full = team.seats.used >= team.seats.limit;

  if (full) {
    return (
      <Notice tone="brand">
        Every seat on your plan is taken.{" "}
        <Link href="/dashboard/billing" className="text-primary font-semibold hover:underline">
          Choose a bigger plan
        </Link>{" "}
        or remove someone to invite a new teammate.
      </Notice>
    );
  }

  return (
    <form
      onSubmit={handleSubmit((values) => invite.mutate(values))}
      className="flex flex-col gap-2 sm:flex-row sm:items-start"
      noValidate
    >
      <FormInput<TeamInviteValues>
        control={control}
        errors={formState.errors}
        name="email"
        type="email"
        placeholder={team.verified_domain ? `name@${team.verified_domain}` : "name@yourcompany.com"}
        aria-label="Teammate's work email"
        icon={Mail}
        containerClassName="flex-1"
        hint={team.verified_domain ? `Only @${team.verified_domain} addresses can join your company.` : undefined}
      />
      <Button type="submit" isLoading={invite.isPending} className="h-11 shrink-0 rounded-xl">
        <Send /> Send invite
      </Button>
    </form>
  );
};

export const TeamPage = function () {
  const { data } = useGetData<APIResponse<Team>>({ url: API_ENDPOINTS.client.team, staleTime: 0 });
  const team = data?.data;

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Team</h1>
        <p className="text-muted-foreground mt-1">
          Everyone on your team can search, shortlist, unlock and message. Only the owner manages the team and billing.
        </p>
      </div>

      {!team ? (
        <>
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </>
      ) : (
        <Stagger step={0.07} className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <StaggerItem>
            <SeatMeter seats={team.seats} />
          </StaggerItem>

          {team.can_manage ? (
            <StaggerItem className="grid gap-3 rounded-2xl border bg-white p-5">
              <div>
                <p className="font-bold">Invite a teammate</p>
                <p className="text-muted-foreground text-[13px]">
                  They get an email link to set up their account. It works for 7 days.
                </p>
              </div>
              {team.verified_domain ? (
                <InviteForm team={team} />
              ) : (
                <Notice tone="warning">
                  Verify your company email on the{" "}
                  <Link href="/dashboard/billing" className="font-semibold underline">
                    Plan &amp; billing
                  </Link>{" "}
                  page first. Invites only go to your company&apos;s domain.
                </Notice>
              )}
            </StaggerItem>
          ) : (
            <StaggerItem>
              <Notice tone="brand">Ask your company&apos;s owner to invite teammates or change the plan.</Notice>
            </StaggerItem>
          )}

          <StaggerItem className="rounded-2xl border bg-white px-5 py-2">
            <ul className="divide-y">
              {team.members.map((member) => (
                <MemberRow key={member.user_id} member={member} canManage={team.can_manage} />
              ))}
            </ul>
          </StaggerItem>

          {team.invites.length > 0 && (
            <StaggerItem className="rounded-2xl border bg-white px-5 py-2">
              <p className="pt-3 text-sm font-bold">Pending invites</p>
              <ul className="divide-y">
                {team.invites.map((invite) => (
                  <InviteRow key={invite.id} invite={invite} />
                ))}
              </ul>
            </StaggerItem>
          )}
        </Stagger>
      )}
    </div>
  );
};
