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
import { CardHead } from "@/components/shared/card-head";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Notice } from "@/components/shared/notice";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { teamInviteSchema, type TeamInviteValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { Team, TeamInvite, TeamMember } from "@/types/workspace";

const SeatsCard = function ({ seats }: { seats: Team["seats"] }) {
  const free = Math.max(0, seats.limit - seats.used);

  return (
    <Card className="gap-0 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-[13px] font-semibold">Seats used</p>
          <p className="mt-1 text-[30px] leading-none font-extrabold tracking-[-0.04em] tabular-nums">
            {seats.used}
            <span className="text-muted-foreground text-base font-bold"> of {seats.limit}</span>
          </p>
        </div>
        <TeamArt className="h-14 w-20" />
      </div>
      <div className="mt-4 flex h-2 gap-1" aria-hidden>
        {Array.from({ length: seats.limit }, (_, index) => (
          <motion.span
            key={index}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.1 + index * 0.06, duration: 0.4, ease: EASE_OUT }}
            className={cn(
              "flex-1 origin-left rounded-full",
              index < seats.members ? "bg-primary" : index < seats.used ? "bg-brand-300" : "bg-line-2",
            )}
          />
        ))}
      </div>
      <p className="text-muted-foreground mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <i className="bg-primary size-2 rounded-full" /> {seats.members} member{seats.members === 1 ? "" : "s"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="bg-brand-300 size-2 rounded-full" /> {seats.pending} invite{seats.pending === 1 ? "" : "s"}{" "}
          pending
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="bg-line-2 size-2 rounded-full" /> {free} free
        </span>
      </p>
      <p className="text-muted-foreground border-line-2 mt-4 border-t pt-3 text-xs">
        Your plan sets the seats. The whole team shares one daily unlock allowance.
      </p>
    </Card>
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

  if (team.seats.used >= team.seats.limit) {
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
      <Button type="submit" isLoading={invite.isPending} className="h-10.5 shrink-0">
        <Send /> Send invite
      </Button>
    </form>
  );
};

const InviteCard = function ({ team }: { team: Team }) {
  return (
    <Card className="gap-0 p-5">
      <CardHead
        title="Invite a teammate"
        sub="They get an email link to set up their account. It works for 7 days."
        className="mb-4"
      />
      {!team.can_manage ? (
        <Notice tone="brand">Ask your company&apos;s owner to invite teammates or change the plan.</Notice>
      ) : team.verified_domain ? (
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
    </Card>
  );
};

const RoleBadge = function ({ member }: { member: TeamMember }) {
  return member.role === "OWNER" ? (
    <span className="bg-highlight-50 text-warn inline-flex h-5.5 items-center gap-1 rounded-full px-2 text-[11.5px] font-bold">
      <Crown className="size-3" /> Owner
    </span>
  ) : (
    <span className="bg-line-2 text-ink-2 inline-flex h-5.5 items-center rounded-full px-2 text-[11.5px] font-semibold">
      Member
    </span>
  );
};

const MemberActions = function ({ member }: { member: TeamMember }) {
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
    <div className="flex shrink-0 items-center justify-end gap-1">
      <Button variant="ghost" size="sm" onClick={() => setPromoting(true)}>
        <Crown /> <span className="max-sm:sr-only">Make owner</span>
      </Button>
      <Button variant="ghost" size="sm" className="hover:text-destructive" onClick={() => setRemoving(true)}>
        <UserMinus /> <span className="max-sm:sr-only">Remove</span>
      </Button>
      <ConfirmDialog
        isOpen={promoting}
        onOpenChange={setPromoting}
        title={`Make ${name} the owner?`}
        description="They'll manage the team and billing, and you become a member. Only they can hand ownership back."
        confirmLabel="Make owner"
        icon={Crown}
        onConfirm={() => promote.mutate()}
        isLoading={promote.isPending}
      />
      <ConfirmDialog
        isOpen={removing}
        onOpenChange={setRemoving}
        title={`Remove ${name}?`}
        description="They're signed out at once and lose access to your workspace. Messages they sent and shortlists they built stay with your company."
        confirmLabel="Remove"
        confirmVariant="destructive"
        icon={UserMinus}
        tone="danger"
        onConfirm={() => remove.mutate()}
        isLoading={remove.isPending}
      />
    </div>
  );
};

const Who = function ({ member }: { member: TeamMember }) {
  const name = member.name ?? member.email;

  return (
    <div className="flex min-w-0 items-center gap-3">
      <InitialsAvatar name={name} src={member.photo_url} round />
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-bold">
          <span className="truncate">{name}</span>
          {member.is_you && <span className="text-muted-foreground text-xs font-semibold">You</span>}
        </p>
        <p className="text-muted-foreground truncate text-xs">{member.email}</p>
      </div>
    </div>
  );
};

const lastActive = (member: TeamMember) => (member.last_active_at ? relativeTime(member.last_active_at) : "Not yet");

const MembersCard = function ({ team }: { team: Team }) {
  const manageable = (member: TeamMember) => team.can_manage && member.role !== "OWNER";

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <CardHead
        title="Members"
        sub={`${team.members.length} on the team · unlocks counted over the last 30 days`}
        className="px-5 pt-5 pb-4"
      />
      <table className="hidden w-full text-sm xl:table">
        <thead>
          <tr className="text-muted-foreground border-line-2 bg-page/60 border-y text-left text-[11.5px] font-semibold tracking-wide uppercase [&_th]:px-5 [&_th]:py-2.5">
            <th>Member</th>
            <th>Role</th>
            <th className="text-right">Unlocks</th>
            <th>Last active</th>
            <th>Joined</th>
            {team.can_manage && <th className="sr-only">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-line-2 divide-y">
          {team.members.map((member) => (
            <tr key={member.user_id} className="hover:bg-page/60 transition-colors [&_td]:px-5 [&_td]:py-3">
              <td className="w-[38%] max-w-0">
                <Who member={member} />
              </td>
              <td>
                <RoleBadge member={member} />
              </td>
              <td className="text-right font-bold tabular-nums">{member.unlocks_30d}</td>
              <td className="text-muted-foreground whitespace-nowrap">{lastActive(member)}</td>
              <td className="text-muted-foreground whitespace-nowrap">{formatDate(member.joined_at)}</td>
              {team.can_manage && <td>{manageable(member) && <MemberActions member={member} />}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-line-2 border-line-2 divide-y border-t xl:hidden">
        {team.members.map((member) => (
          <li key={member.user_id} className="grid gap-2.5 px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <Who member={member} />
              <RoleBadge member={member} />
            </div>
            <p className="text-muted-foreground flex flex-wrap gap-x-3 pl-[50px] text-xs">
              <span>
                <b className="text-ink-2 tabular-nums">{member.unlocks_30d}</b> unlocks
              </span>
              <span>Active {lastActive(member)}</span>
              <span>Joined {formatDate(member.joined_at)}</span>
            </p>
            {manageable(member) && (
              <div className="pl-[42px]">
                <MemberActions member={member} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </Card>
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
    <li className="flex items-center gap-3 px-5 py-3">
      <span className="bg-page text-muted-foreground grid size-9.5 shrink-0 place-items-center rounded-full border border-dashed">
        <Mail className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{invite.email}</p>
        <p className="text-muted-foreground flex items-center gap-1 text-xs">
          <Clock className="size-3 shrink-0" />
          <span className="truncate">
            Sent {formatDate(invite.sent_at)}
            {invite.invited_by ? ` by ${invite.invited_by}` : ""} · expires {formatDate(invite.expires_at)}
          </span>
        </p>
      </div>
      <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setRevoking(true)}>
        <X /> <span className="max-sm:sr-only">Withdraw</span>
      </Button>
      <ConfirmDialog
        isOpen={revoking}
        onOpenChange={setRevoking}
        title="Withdraw this invite?"
        description={`The link sent to ${invite.email} stops working and the seat is freed.`}
        confirmLabel="Withdraw"
        icon={X}
        onConfirm={() => revoke.mutate()}
        isLoading={revoke.isPending}
      />
    </li>
  );
};

export const TeamPage = function () {
  const { data } = useGetData<APIResponse<Team>>({ url: API_ENDPOINTS.client.team, staleTime: 0 });
  const team = data?.data;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Team"
        description="Everyone on your team can search, shortlist, unlock and message. Only the owner manages the team and billing."
      />

      {!team ? (
        <>
          <div className="grid gap-4.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <Skeleton className="h-48 rounded-[18px]" />
            <Skeleton className="h-48 rounded-[18px]" />
          </div>
          <Skeleton className="h-72 rounded-[18px]" />
        </>
      ) : (
        <Stagger step={0.07} className="grid grid-cols-[minmax(0,1fr)] gap-4.5">
          <StaggerItem className="grid grid-cols-[minmax(0,1fr)] gap-4.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <SeatsCard seats={team.seats} />
            <InviteCard team={team} />
          </StaggerItem>

          <StaggerItem>
            <MembersCard team={team} />
          </StaggerItem>

          {team.invites.length > 0 && (
            <StaggerItem>
              <Card className="gap-0 overflow-hidden p-0">
                <CardHead
                  title="Pending invites"
                  sub="Each one holds a seat until it's accepted, withdrawn or expires."
                  className="border-line-2 border-b px-5 pt-5 pb-4"
                />
                <ul className="divide-line-2 divide-y">
                  {team.invites.map((invite) => (
                    <InviteRow key={invite.id} invite={invite} />
                  ))}
                </ul>
              </Card>
            </StaggerItem>
          )}
        </Stagger>
      )}
    </div>
  );
};
