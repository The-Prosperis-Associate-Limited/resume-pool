"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Folder, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { ShortlistArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Meter } from "@/components/charts/meter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { cn } from "@/lib/utils";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { listNameSchema, type ListNameValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { Shortlist } from "@/types/workspace";
import { FOLDER_TONES } from "./home/home-cards";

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

const ListCard = function ({ list, index }: { list: Shortlist; index: number }) {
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
      <div className="mt-auto pt-5">
        <p className="text-muted-foreground mb-1.5 flex justify-between text-xs">
          <span>
            <b className="text-ink-2 tabular-nums">{unlocked}</b> of {list.count} unlocked
          </span>
          <span>Updated {formatDate(list.updated_at)}</span>
        </p>
        <Meter value={list.count ? (unlocked / list.count) * 100 : 0} label={`${unlocked} of ${list.count} unlocked`} />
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
  const { data } = useGetData<APIResponse<Shortlist[]>>({ url: API_ENDPOINTS.client.shortlists, staleTime: 0 });
  const lists = data?.data;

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

      {!lists ? (
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-40 rounded-[18px]" />
          ))}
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
        <Stagger
          step={0.05}
          className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4"
        >
          {lists.map((list, index) => (
            <StaggerItem key={list.id}>
              <ListCard list={list} index={index} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <ShortlistNameDialog isOpen={creating} onOpenChange={setCreating} />
    </div>
  );
};
