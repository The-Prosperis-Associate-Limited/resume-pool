"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { ShortlistArt } from "@/components/illustrations/empty-art";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatDate } from "@/lib/billing";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { listNameSchema, type ListNameValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { Shortlist } from "@/types/workspace";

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

const ListCard = function ({ list }: { list: Shortlist }) {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.shortlist(list.id),
    method: "delete",
    onSuccessMessage: "Shortlist deleted",
    onSuccess: () => setDeleting(false),
  });

  return (
    <div className="hover:border-brand-600/40 group relative flex h-full flex-col rounded-2xl border bg-white p-5 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/dashboard/shortlists/${list.id}`} className="min-w-0 after:absolute after:inset-0">
          <p className="truncate text-[15px] font-bold">{list.name}</p>
          <p className="text-muted-foreground mt-0.5 text-[13px]">
            {list.count} candidate{list.count === 1 ? "" : "s"}
          </p>
        </Link>
        <div className="relative z-10 flex shrink-0 gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label={`Rename ${list.name}`} onClick={() => setRenaming(true)}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${list.name}`} onClick={() => setDeleting(true)}>
            <Trash2 />
          </Button>
        </div>
      </div>
      <p className="text-muted-foreground mt-auto flex items-center justify-between gap-2 pt-5 text-xs">
        <span className="truncate">
          {list.created_by ? `By ${list.created_by} · ` : ""}Updated {formatDate(list.updated_at)}
        </span>
        <ArrowRight className="text-faint size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </p>

      <ShortlistNameDialog isOpen={renaming} onOpenChange={setRenaming} list={list} />
      <ConfirmDialog
        isOpen={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${list.name}?`}
        description="The shortlist goes for everyone on your team. The candidates and any CVs you unlocked aren't affected."
        confirmLabel="Delete"
        confirmVariant="destructive"
        icon={Trash2}
        iconClassName="text-destructive"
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Shortlists</h1>
          <p className="text-muted-foreground mt-1">
            Shared with your whole team. Candidates stay anonymised on a shortlist until you unlock them.
          </p>
        </div>
        <Button className="rounded-xl" onClick={() => setCreating(true)}>
          <Plus /> New shortlist
        </Button>
      </div>

      {!lists ? (
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : lists.length === 0 ? (
        <EmptyState
          art={<ShortlistArt className="size-28" />}
          title="No shortlists yet"
          description="Save candidates from the search or from an unlocked CV, and compare them with your team."
          action={
            <Button asChild variant="outline" className="rounded-xl">
              <Link href="/dashboard/search">Search talent</Link>
            </Button>
          }
        />
      ) : (
        <Stagger
          step={0.05}
          className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4"
        >
          {lists.map((list) => (
            <StaggerItem key={list.id}>
              <ListCard list={list} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <ShortlistNameDialog isOpen={creating} onOpenChange={setCreating} />
    </div>
  );
};
