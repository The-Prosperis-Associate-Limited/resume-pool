"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Folder, History, Lock, LockOpen, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { ShortlistArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { AppTabs } from "@/components/shared/app-tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { SearchBox } from "@/components/shared/search-box";
import { StatCard } from "@/components/shared/stat-card";
import { Meter } from "@/components/charts/meter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { listNameSchema, type ListNameValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { Shortlist, ShortlistCard, ShortlistsOverview } from "@/types/workspace";
import { FOLDER_TONES } from "./home/home-cards";
import { shortlistActivityText } from "./shortlist-parts";

interface NameDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  list?: Shortlist;
}

export const ShortlistNameDialog = function ({ isOpen, onOpenChange, list }: NameDialogProps) {
  const { control, handleSubmit, reset, formState } = useForm<ListNameValues>({
    resolver: zodResolver(listNameSchema),
    values: { name: list?.name ?? "" },
  });
  const save = useSubmitData<ListNameValues>({
    url: list ? API_ENDPOINTS.client.shortlist(list.id) : API_ENDPOINTS.client.shortlists,
    method: list ? "patch" : "post",
    onSuccessMessage: list ? "Shortlist renamed" : "Shortlist created",
    onSuccess: () => {
      reset();
      onOpenChange(false);
    },
  });

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={list ? "Rename shortlist" : "New shortlist"}
      description={list ? undefined : "Group candidates for a role or a hiring round. Your whole team shares it."}
      isSubmitting={save.isPending}
      primaryAction={{ label: list ? "Save" : "Create shortlist", form: "shortlist-name", isLoading: save.isPending }}
    >
      <form id="shortlist-name" onSubmit={handleSubmit((values) => save.mutate(values))} noValidate>
        <FormInput<ListNameValues>
          control={control}
          errors={formState.errors}
          name="name"
          label="Name"
          placeholder="e.g. Finance leads, Q1"
          maxLength={60}
          autoFocus
        />
      </form>
    </AppDialog>
  );
};

type Sort = "updated" | "size" | "name";

const SORTS: Record<Sort, (a: ShortlistCard, b: ShortlistCard) => number> = {
  updated: (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
  size: (a, b) => b.count - a.count,
  name: (a, b) => a.name.localeCompare(b.name),
};

const Faces = function ({ list }: { list: ShortlistCard }) {
  if (!list.faces.length) return <span className="text-muted-foreground text-xs">No candidates yet</span>;
  const more = list.count - list.faces.length;

  return (
    <div className="flex items-center">
      {list.faces.map((face, index) => (
        <motion.span
          key={face.public_ref}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...SPRING, delay: 0.08 + index * 0.04 }}
          className={cn("rounded-[11px] ring-2 ring-white", index > 0 && "-ml-2")}
          title={face.unlocked ? (face.name ?? face.public_ref) : `${face.public_ref}, anonymised`}
        >
          {face.unlocked ? (
            <InitialsAvatar name={face.name ?? face.public_ref} src={face.photo_url} size="sm" />
          ) : (
            <AnonAvatar className="size-7.5" />
          )}
        </motion.span>
      ))}
      {more > 0 && (
        <span className="bg-line-2 text-ink-2 -ml-2 grid h-7.5 min-w-7.5 place-items-center rounded-[9px] px-1.5 text-[11px] font-bold ring-2 ring-white">
          +{more}
        </span>
      )}
    </div>
  );
};

const ListCard = function ({ list, index }: { list: ShortlistCard; index: number }) {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.shortlist(list.id),
    method: "delete",
    onSuccessMessage: "Shortlist deleted",
    onSuccess: () => setDeleting(false),
  });
  const unlocked = list.unlocked ?? 0;

  return (
    <div className="group ease-smooth hover:shadow-card relative flex h-full flex-col rounded-[18px] border bg-white p-5 shadow-xs transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-[12px]",
            FOLDER_TONES[index % FOLDER_TONES.length],
          )}
        >
          <Folder className="size-4.5" />
        </span>
        <Link
          href={`/dashboard/shortlists/${list.id}`}
          className="min-w-0 flex-1 pr-16 after:absolute after:inset-0 lg:pr-0"
        >
          <p className="truncate text-[15px] font-bold">{list.name}</p>
          <p className="text-muted-foreground truncate text-[12.5px]">
            {list.count} candidate{list.count === 1 ? "" : "s"}
            {list.created_by ? ` · by ${list.created_by}` : ""}
          </p>
        </Link>
        <div className="absolute top-3.5 right-3.5 z-10 flex gap-0.5 rounded-[10px] bg-white opacity-100 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
          <Button variant="ghost" size="icon-sm" aria-label={`Rename ${list.name}`} onClick={() => setRenaming(true)}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${list.name}`} onClick={() => setDeleting(true)}>
            <Trash2 />
          </Button>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <Faces list={list} />
      </div>
      {!!list.roles.length && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {list.roles.map((role) => (
            <span
              key={role.title}
              className="bg-line-2 text-ink-2 max-w-full truncate rounded-[7px] px-2.25 py-0.75 text-xs font-semibold"
            >
              {role.title}
              {role.count > 1 && <span className="text-muted-foreground"> · {role.count}</span>}
            </span>
          ))}
        </div>
      )}
      <div className="mt-auto pt-5">
        <p className="text-muted-foreground mb-1.5 flex justify-between gap-3 text-xs">
          <span>
            <b className="text-ink-2 tabular-nums">{unlocked}</b> of {list.count} unlocked
          </span>
          <span className="truncate">Updated {formatDate(list.updated_at)}</span>
        </p>
        <Meter value={list.count ? (unlocked / list.count) * 100 : 0} label={`${unlocked} of ${list.count} unlocked`} />
        {list.last_activity && (
          <p className="text-muted-foreground border-line-2 mt-3.5 flex items-center gap-1.5 border-t pt-3 text-[12px]">
            <History className="size-3.5 shrink-0" />
            <span className="truncate">{shortlistActivityText(list.last_activity)}</span>
            <span className="text-subtle ml-auto shrink-0">{relativeTime(list.last_activity.at)}</span>
          </p>
        )}
      </div>

      <ShortlistNameDialog isOpen={renaming} onOpenChange={setRenaming} list={list} />
      <ConfirmDialog
        isOpen={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${list.name}?`}
        description="The shortlist goes for everyone on your team. The candidates and any CVs you unlocked aren't affected."
        confirmLabel="Delete"
        confirmVariant="destructive"
        icon={Trash2}
        tone="danger"
        onConfirm={() => remove.mutate()}
        isLoading={remove.isPending}
      />
    </div>
  );
};

export const ShortlistsPage = function () {
  const [creating, setCreating] = useState(false);
  const [typed, setTyped] = useState("");
  const [sort, setSort] = useState<Sort>("updated");
  const { data } = useGetData<APIResponse<ShortlistsOverview>>({
    url: API_ENDPOINTS.client.shortlistsOverview,
    staleTime: 0,
  });
  const overview = data?.data;
  const lists = overview?.lists;
  const needle = typed.trim().toLowerCase();
  const shown = (lists ?? [])
    .filter(
      (list) =>
        !needle ||
        list.name.toLowerCase().includes(needle) ||
        list.roles.some((role) => role.title.toLowerCase().includes(needle)),
    )
    .sort(SORTS[sort]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHeader
        title="Shortlists"
        description="Shared with your whole team. Candidates stay anonymised on a shortlist until you unlock them."
      >
        <Button asChild variant="secondary">
          <Link href="/dashboard/search">
            <Search /> Search talent
          </Link>
        </Button>
        <Button onClick={() => setCreating(true)}>
          <Plus /> New shortlist
        </Button>
      </PageHeader>

      {!overview || !lists ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-28 rounded-[18px]" />
            ))}
          </div>
          <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-60 rounded-[18px]" />
            ))}
          </div>
        </div>
      ) : lists.length === 0 ? (
        <EmptyState
          art={<ShortlistArt className="h-24 w-32" />}
          title="No shortlists yet"
          description="Save candidates from the search or from an unlocked CV, and compare them with your team."
          action={
            <Button onClick={() => setCreating(true)}>
              <Plus /> New shortlist
            </Button>
          }
        />
      ) : (
        <>
          <Stagger step={0.05} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Shortlists" icon={Folder} value={overview.summary.lists} />
            <StatCard
              label="Candidates"
              icon={Users}
              tone="info"
              value={overview.summary.candidates}
              footer="Counted once across lists"
            />
            <StatCard
              label="Unlocked"
              icon={LockOpen}
              tone="violet"
              value={overview.summary.unlocked}
              footer={
                overview.summary.candidates
                  ? `${Math.round((overview.summary.unlocked / overview.summary.candidates) * 100)}% of candidates`
                  : undefined
              }
            />
            <StatCard
              label="Still locked"
              icon={Lock}
              tone="amber"
              value={overview.summary.locked}
              footer={
                overview.summary.unavailable ? `${overview.summary.unavailable} no longer live` : "All still live"
              }
            />
          </Stagger>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchBox value={typed} onChange={setTyped} placeholder="Search lists or roles" />
            <AppTabs<Sort>
              tabs={[
                { value: "updated", label: "Recent" },
                { value: "size", label: "Most candidates" },
                { value: "name", label: "A-Z" },
              ]}
              value={sort}
              onValueChange={setSort}
            />
          </div>
          {shown.length ? (
            <Stagger
              key={sort}
              step={0.04}
              className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4"
            >
              {shown.map((list) => (
                <StaggerItem key={list.id}>
                  <ListCard list={list} index={lists.indexOf(list)} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState
              icon={Search}
              title="No shortlist matches"
              description={`Nothing called “${typed.trim()}” and no candidates in that role.`}
              action={
                <Button variant="secondary" onClick={() => setTyped("")}>
                  Clear search
                </Button>
              }
            />
          )}
        </>
      )}

      <ShortlistNameDialog isOpen={creating} onOpenChange={setCreating} />
    </div>
  );
};
