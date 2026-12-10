"use client";

import { Check, Copy, MoreHorizontal, UserPlus } from "lucide-react";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ACCOUNT_STATUS, ADMIN_ROLE_LABEL, ADMIN_ROLES, formatRelative } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminTeamMember } from "@/types/admin-ops";
import type { AdminRole } from "@/types/auth";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { PageHeader, ListCard } from "./list-controls";

const RolePicker = function ({ value, onChange }: { value: AdminRole; onChange: (role: AdminRole) => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2" role="radiogroup" aria-label="Role">
      {ADMIN_ROLES.map((role) => (
        <label
          key={role.value}
          className={cn(
            "flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors",
            value === role.value ? "border-primary bg-brand-50/60" : "hover:border-brand-600/40",
          )}
        >
          <input
            type="radio"
            name="role"
            checked={value === role.value}
            onChange={() => onChange(role.value)}
            className="accent-primary mt-1"
          />
          <span>
            <span className="block text-sm font-semibold">{role.label}</span>
            <span className="text-muted-foreground block text-xs">{role.description}</span>
          </span>
        </label>
      ))}
    </div>
  );
};

const Field = function ({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <input {...props} className="bg-page focus:border-primary h-10 rounded-xl border px-3 text-sm outline-none" />
    </label>
  );
};

const InviteDialog = function ({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", admin_role: "REVIEWER" as AdminRole });
  const [result, setResult] = useState<{ email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const invite = useSubmitData<typeof form, APIResponse<{ admin: AdminTeamMember; temporary_password: string }>>({
    url: API_ENDPOINTS.admin.team,
    onSuccessMessage: "Admin invited",
    onSuccess: (response) =>
      setResult({ email: response.data.admin.email, password: response.data.temporary_password }),
  });

  if (result) {
    return (
      <AppDialog
        isOpen
        onOpenChange={(open) => !open && onClose()}
        title="Share this password once"
        description={`We've emailed ${result.email} a sign-in link but not the password. Give it to them another way; they must change it at first sign-in. It won't be shown again.`}
        primaryAction={{ label: "Done", onClick: onClose }}
      >
        <div className="bg-page flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
          <code className="text-base font-bold tracking-wider break-all">{result.password}</code>
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 rounded-lg"
            onClick={() => {
              void navigator.clipboard?.writeText(result.password);
              setCopied(true);
            }}
          >
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </AppDialog>
    );
  }

  return (
    <AppDialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      title="Invite an admin"
      description="They get a temporary password to sign in with and must set their own straight away."
      isSubmitting={invite.isPending}
      primaryAction={{ label: "Send invite", isLoading: invite.isPending, onClick: () => invite.mutate(form) }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
          <Field
            label="First name"
            value={form.first_name}
            onChange={(event) => setForm({ ...form, first_name: event.target.value })}
          />
          <Field
            label="Last name"
            value={form.last_name}
            onChange={(event) => setForm({ ...form, last_name: event.target.value })}
          />
        </div>
        <Field
          label="Work email"
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        <RolePicker value={form.admin_role} onChange={(admin_role) => setForm({ ...form, admin_role })} />
      </div>
    </AppDialog>
  );
};

type Pending = { kind: "role" | "suspend" | "reactivate" | "remove"; member: AdminTeamMember };

const MemberAction = function ({ pending, onClose }: { pending: Pending; onClose: () => void }) {
  const { member, kind } = pending;
  const [role, setRole] = useState<AdminRole>(member.role);
  const url = {
    role: API_ENDPOINTS.admin.teamRole(member.id),
    suspend: API_ENDPOINTS.admin.teamSuspend(member.id),
    reactivate: API_ENDPOINTS.admin.teamReactivate(member.id),
    remove: API_ENDPOINTS.admin.teamMember(member.id),
  }[kind];
  const act = useSubmitData<Record<string, unknown>>({
    url,
    method: kind === "role" ? "patch" : kind === "remove" ? "delete" : "post",
    onSuccessMessage: {
      role: "Role changed",
      suspend: "Admin suspended and signed out",
      reactivate: "Admin reactivated",
      remove: "Admin removed",
    }[kind],
    onSuccess: onClose,
  });
  const name = member.name ?? member.email;
  const copy = {
    role: { title: `Change ${name}'s role`, description: "Takes effect on their next request.", label: "Save role" },
    suspend: {
      title: `Suspend ${name}?`,
      description: "They're signed out at once and can't sign in until reactivated.",
      label: "Suspend",
    },
    reactivate: {
      title: `Reactivate ${name}?`,
      description: "They can sign in again with their current password.",
      label: "Reactivate",
    },
    remove: {
      title: `Remove ${name}?`,
      description: "Their admin account is deleted. Reviews and decisions they made stay on record.",
      label: "Remove admin",
    },
  }[kind];

  return (
    <AppDialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      title={copy.title}
      description={copy.description}
      isSubmitting={act.isPending}
      primaryAction={{
        label: copy.label,
        variant: kind === "remove" || kind === "suspend" ? "destructive" : "default",
        isLoading: act.isPending,
        onClick: () => act.mutate(kind === "role" ? { admin_role: role } : {}),
      }}
    >
      {kind === "role" ? <RolePicker value={role} onChange={setRole} /> : null}
    </AppDialog>
  );
};

export const TeamManager = function () {
  const { user } = useSession();
  const [page, setPage] = useState(1);
  const [inviting, setInviting] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const { data } = useGetData<PaginatedResponse<AdminTeamMember>>({
    url: `${API_ENDPOINTS.admin.team}?page=${page}&limit=25`,
    shouldFetch: user?.admin?.role === "SUPER_ADMIN",
  });

  if (user && user.admin?.role !== "SUPER_ADMIN") {
    return <Notice tone="warning">Only super admins can manage the admin team.</Notice>;
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Admin team"
        description="Who can work in this console, and what each role may change. Everyone can read everything."
      >
        <Button className="rounded-xl" onClick={() => setInviting(true)}>
          <UserPlus /> Invite admin
        </Button>
      </PageHeader>

      {!data ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <>
          <ListCard>
            <Stagger key={page} step={0.03} className="divide-y">
              {data.data.map((member) => {
                const self = member.id === user?.id;
                return (
                  <StaggerItem key={member.id}>
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-5">
                      <InitialsAvatar name={member.name ?? member.email} src={member.photo_url} size="md" round />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {member.name ?? member.email}{" "}
                          {self && <span className="text-subtle text-xs font-normal">(you)</span>}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {ADMIN_ROLE_LABEL[member.role]} · {member.email} ·{" "}
                          {member.must_change_password
                            ? "hasn't signed in yet"
                            : `active ${formatRelative(member.last_active_at)}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge
                          kind="custom"
                          style={ACCOUNT_STATUS[member.account_status]}
                          className="hidden sm:inline-flex"
                        />
                        {!self && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                className="rounded-lg"
                                aria-label={`Manage ${member.name ?? member.email}`}
                              >
                                <MoreHorizontal />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => setPending({ kind: "role", member })}>
                                Change role
                              </DropdownMenuItem>
                              {member.account_status === "SUSPENDED" ? (
                                <DropdownMenuItem onSelect={() => setPending({ kind: "reactivate", member })}>
                                  Reactivate
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onSelect={() => setPending({ kind: "suspend", member })}>
                                  Suspend
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => setPending({ kind: "remove", member })}
                              >
                                Remove
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </ListCard>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}

      {inviting && <InviteDialog onClose={() => setInviting(false)} />}
      {pending && (
        <MemberAction key={`${pending.kind}-${pending.member.id}`} pending={pending} onClose={() => setPending(null)} />
      )}
    </div>
  );
};
