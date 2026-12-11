"use client";

import Link from "next/link";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { AppDialog } from "@/components/shared/app-dialog";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { titleOf } from "@/components/pool/pool-result-card";
import {
  AVAILABILITY_LABELS,
  formatNaira,
  formatYears,
  JOB_TYPE_LABELS,
  LANGUAGE_LEVEL_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/onboarding";
import type { ShortlistEntry } from "@/types/workspace";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  entries: ShortlistEntry[];
}

type Previewed = ShortlistEntry & { preview: NonNullable<ShortlistEntry["preview"]> };

const none = <span className="text-subtle">Not given</span>;

const ROWS: { label: string; render: (entry: Previewed) => React.ReactNode }[] = [
  {
    label: "Experience",
    render: ({ preview }) => (preview.roles.length ? formatYears(preview.months_experience) : "New to work"),
  },
  {
    label: "Location",
    render: ({ preview }) => (
      <>
        {[preview.location.city, preview.location.state].filter(Boolean).join(", ") || "Not given"}
        {preview.location.open_to_relocate && (
          <span className="text-muted-foreground block text-xs">Will relocate</span>
        )}
      </>
    ),
  },
  {
    label: "Salary ask",
    render: ({ preview }) =>
      preview.salary ? `${formatNaira(preview.salary.min)}–${formatNaira(preview.salary.max)} a month` : none,
  },
  {
    label: "Availability",
    render: ({ preview }) => (preview.availability ? AVAILABILITY_LABELS[preview.availability] : none),
  },
  {
    label: "Work",
    render: ({ preview }) =>
      [
        ...preview.job_types.map((type) => JOB_TYPE_LABELS[type]),
        ...preview.work_modes.map((mode) => WORK_MODE_LABELS[mode]),
      ].join(" · ") || none,
  },
  {
    label: "Recent roles",
    render: ({ preview }) =>
      preview.roles.length ? (
        <ul className="grid gap-1">
          {preview.roles.slice(0, 3).map((role, index) => (
            <li key={`${role.title}-${index}`}>
              {role.title}
              <span className="text-muted-foreground text-xs">
                {" "}
                · {role.is_current ? "now" : formatYears(role.months)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        none
      ),
  },
  {
    label: "Skills",
    render: ({ preview }) =>
      preview.skills.length ? (
        <div className="flex flex-wrap gap-1">
          {preview.skills.slice(0, 10).map((skill) => (
            <span key={skill} className="bg-line-2 text-ink-2 rounded-[7px] px-2 py-0.5 text-xs font-semibold">
              {skill}
            </span>
          ))}
        </div>
      ) : (
        none
      ),
  },
  {
    label: "Qualifications",
    render: ({ preview }) =>
      preview.qualifications.length ? (
        <ul className="grid gap-1">
          {preview.qualifications.map((entry, index) => (
            <li key={index}>{[entry.qualification, entry.field_of_study].filter(Boolean).join(", ")}</li>
          ))}
        </ul>
      ) : (
        none
      ),
  },
  {
    label: "Certifications",
    render: ({ preview }) =>
      preview.certifications.length ? preview.certifications.map((entry) => entry.name).join(", ") : none,
  },
  {
    label: "Languages",
    render: ({ preview }) =>
      preview.languages.length
        ? preview.languages
            .map((entry) => `${entry.name} (${LANGUAGE_LEVEL_LABELS[entry.level].toLowerCase()})`)
            .join(", ")
        : none,
  },
];

export const ShortlistCompare = function ({ isOpen, onOpenChange, entries }: Props) {
  const shown = entries.filter((entry): entry is Previewed => !!entry.preview);

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="document"
      title="Compare candidates"
      description="Side by side from what their profiles show. Locked candidates stay anonymous here too."
      cancelLabel="Close"
    >
      <div className="max-h-[68dvh] overflow-auto rounded-[14px] border">
        <table className="w-full min-w-[560px] table-fixed border-collapse text-left text-[13px]">
          <colgroup>
            <col className="w-28 sm:w-36" />
            {shown.map((entry) => (
              <col key={entry.public_ref} />
            ))}
          </colgroup>
          <thead className="bg-page sticky top-0 z-10">
            <tr>
              <th className="border-b px-3 py-3" />
              {shown.map((entry) => {
                const href = entry.unlocked
                  ? `/dashboard/unlocked/${entry.public_ref}`
                  : `/dashboard/search/${entry.public_ref}`;
                return (
                  <th key={entry.public_ref} className="border-b border-l px-3 py-3 align-top font-normal">
                    <div className="flex items-start gap-2.5">
                      {entry.identity?.name ? (
                        <InitialsAvatar name={entry.identity.name} src={entry.identity.photo_url} size="sm" />
                      ) : (
                        <AnonAvatar className="size-8 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <Link href={href} className="hover:text-primary line-clamp-2 font-bold break-words">
                          {titleOf(entry.preview)}
                        </Link>
                        <p className="text-muted-foreground truncate text-xs">
                          {entry.identity?.name ?? entry.public_ref}
                        </p>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-line-2 border-b last:border-b-0">
                <th scope="row" className="text-muted-foreground px-3 py-2.5 align-top text-xs font-semibold">
                  {row.label}
                </th>
                {shown.map((entry) => (
                  <td key={entry.public_ref} className="border-line-2 border-l px-3 py-2.5 align-top break-words">
                    {row.render(entry)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppDialog>
  );
};
