"use client";

import { Check, Copy, KeyRound, RotateCcw, ShieldOff, UserMinus } from "lucide-react";
import { useState } from "react";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppInput } from "@/components/shared/app-input";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ADMIN_ROLES } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { cn } from "@/lib/utils";
import type { AdminTeamMember } from "@/types/admin-ops";
import type { AdminRole } from "@/types/auth";
import type { APIResponse } from "@/types/response";

export const RolePicker = function ({ value, onChange }: { value: AdminRole; onChange: (role: AdminRole) => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2" role="radiogroup" aria-label="Role">
      {ADMIN_ROLES.map((role) => (
        <label
          key={role.value}
          className={cn(
            "flex cursor-pointer gap-3 rounded-[14px] border p-3 transition-colors",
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

export const InviteDialog = function ({ onClose }: { onClose: () => void }) {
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
        <div className="bg-page flex items-center justify-between gap-3 rounded-[14px] border px-4 py-3">
          <code className="flex min-w-0 items-center gap-2 text-base font-bold tracking-wider break-all">
            <KeyRound className="text-primary size-4 shrink-0" />
            {result.password}
          </code>
          <Button
            size="sm"
            variant="secondary"
            className="shrink-0"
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
          <AppInput
            label="First name"
            value={form.first_name}
            onChange={(event) => setForm({ ...form, first_name: event.target.value })}
          />
          <AppInput
            label="Last name"
            value={form.last_name}
            onChange={(event) => setForm({ ...form, last_name: event.target.value })}
          />
        </div>
        <AppInput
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

export type PendingAction = { kind: "role" | "suspend" | "reactivate" | "remove"; member: AdminTeamMember };

const RoleDialog = function ({ member, onClose }: { member: AdminTeamMember; onClose: () => void }) {
  const [role, setRole] = useState<AdminRole>(member.role);
  const save = useSubmitData<{ admin_role: AdminRole }>({
    url: API_ENDPOINTS.admin.teamRole(member.id),
    method: "patch",
    onSuccessMessage: "Role changed",
    onSuccess: onClose,
  });
  return (
    <AppDialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      title={`Change ${member.name ?? member.email}'s role`}
      description="Takes effect on their next request. Everyone can read every page; the role decides what they may change."
      isSubmitting={save.isPending}
      primaryAction={{
        label: "Save role",
        isLoading: save.isPending,
        disabled: role === member.role,
        onClick: () => save.mutate({ admin_role: role }),
      }}
    >
      <RolePicker value={role} onChange={setRole} />
    </AppDialog>
  );
};

export const MemberAction = function ({
  pending,
  onClose,
  onRemoved,
}: {
  pending: PendingAction;
  onClose: () => void;
  onRemoved?: () => void;
}) {
  const { member, kind } = pending;
  const name = member.name ?? member.email;
  const url =
    kind === "suspend"
      ? API_ENDPOINTS.admin.teamSuspend(member.id)
      : kind === "reactivate"
        ? API_ENDPOINTS.admin.teamReactivate(member.id)
        : API_ENDPOINTS.admin.teamMember(member.id);
  const act = useSubmitData<Record<string, never>>({
    url,
    method: kind === "remove" ? "delete" : "post",
    skipRefetch: kind === "remove" && !!onRemoved,
    onSuccessMessage:
      kind === "suspend"
        ? "Admin suspended and signed out"
        : kind === "reactivate"
          ? "Admin reactivated"
          : "Admin removed",
    onSuccess: () => {
      onClose();
      if (kind === "remove") onRemoved?.();
    },
  });

  if (kind === "role") return <RoleDialog member={member} onClose={onClose} />;

  const copy = {
    suspend: {
      title: `Suspend ${name}?`,
      description:
        "They're signed out at once and can't sign in until reactivated. Their past decisions stay on record.",
      label: "Suspend",
      icon: ShieldOff,
    },
    reactivate: {
      title: `Reactivate ${name}?`,
      description: "They can sign in again with their current password.",
      label: "Reactivate",
      icon: RotateCcw,
    },
    remove: {
      title: `Remove ${name}?`,
      description:
        "Their admin account is deleted for good. Reviews and decisions they made stay on record without their name.",
      label: "Remove admin",
      icon: UserMinus,
    },
  }[kind];

  return (
    <ConfirmDialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      title={copy.title}
      description={copy.description}
      confirmLabel={copy.label}
      icon={copy.icon}
      confirmVariant={kind === "reactivate" ? "default" : "destructive"}
      isLoading={act.isPending}
      onConfirm={() => act.mutate({})}
    />
  );
};
