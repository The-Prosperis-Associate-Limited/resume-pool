"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bookmark, BookmarkCheck, Check, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { AppDialog } from "@/components/shared/app-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { fadeUp, SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { listNameSchema, type ListNameValues } from "@/schemas/workspace";
import type { APIResponse } from "@/types/response";
import type { Shortlist } from "@/types/workspace";

interface Props {
  publicRef: string;
  className?: string;
  variant?: "default" | "outline" | "ghost" | "glass" | "secondary" | "soft";
  size?: "sm" | "default" | "icon";
}

const ListRow = function ({ list, publicRef }: { list: Shortlist; publicRef: string }) {
  const toggle = useSubmitData<void>({
    url: list.contains
      ? API_ENDPOINTS.client.shortlistEntry(list.id, publicRef)
      : API_ENDPOINTS.client.shortlistEntries(list.id),
    method: list.contains ? "delete" : "post",
    getBody: () => (list.contains ? undefined : { public_ref: publicRef }),
    onSuccessMessage: list.contains ? `Removed from ${list.name}` : `Added to ${list.name}`,
  });

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={!!list.contains}
      disabled={toggle.isPending}
      onClick={() => toggle.mutate()}
      className="hover:bg-page flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors disabled:opacity-60"
    >
      <span
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
          list.contains && "border-primary bg-primary text-white",
        )}
      >
        <AnimatePresence initial={false}>
          {list.contains && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING}>
              <Check className="size-3.5" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{list.name}</span>
        <span className="text-muted-foreground text-xs">
          {list.count} candidate{list.count === 1 ? "" : "s"}
        </span>
      </span>
    </button>
  );
};

export const ShortlistPicker = function ({ publicRef, className, variant = "outline", size = "default" }: Props) {
  const [open, setOpen] = useState(false);
  const { data } = useGetData<APIResponse<Shortlist[]>>({
    url: API_ENDPOINTS.client.shortlistsFor(publicRef),
    staleTime: 0,
    shouldFetch: open || size !== "sm",
  });
  const lists = data?.data;
  const saved = lists?.filter((list) => list.contains).length ?? 0;

  const { control, handleSubmit, reset, formState } = useForm<ListNameValues>({
    resolver: zodResolver(listNameSchema),
    defaultValues: { name: "" },
  });
  const create = useSubmitData<ListNameValues>({
    url: API_ENDPOINTS.client.shortlists,
    getBody: (values) => ({ name: values.name, public_ref: publicRef }),
    onSuccessMessage: "Shortlist created",
    onSuccess: () => reset(),
  });

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setOpen(true)}
        aria-label={
          size === "icon" ? (saved ? `On ${saved} shortlist${saved === 1 ? "" : "s"}` : "Add to shortlist") : undefined
        }
      >
        {saved ? <BookmarkCheck className={variant === "glass" ? undefined : "text-primary"} /> : <Bookmark />}
        {size === "icon"
          ? null
          : size === "sm"
            ? saved
              ? "Shortlisted"
              : "Shortlist"
            : saved
              ? `On ${saved} shortlist${saved === 1 ? "" : "s"}`
              : "Add to shortlist"}
      </Button>

      <AppDialog
        isOpen={open}
        onOpenChange={setOpen}
        title="Add to shortlist"
        description={`Shortlists are shared with your whole team. ${publicRef} stays anonymised on them until you unlock.`}
      >
        <div className="grid gap-3">
          {!lists ? (
            <div className="grid gap-2">
              <Skeleton className="h-12 rounded-xl" />
              <Skeleton className="h-12 rounded-xl" />
            </div>
          ) : lists.length === 0 ? (
            <p className="text-muted-foreground text-sm">No shortlists yet. Name your first one below.</p>
          ) : (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="-mx-2 grid max-h-64 overflow-y-auto"
            >
              {lists.map((list) => (
                <ListRow key={list.id} list={list} publicRef={publicRef} />
              ))}
            </motion.div>
          )}
          <form
            onSubmit={handleSubmit((values) => create.mutate(values))}
            className="flex items-start gap-2 border-t pt-3"
            noValidate
          >
            <FormInput<ListNameValues>
              control={control}
              errors={formState.errors}
              name="name"
              placeholder="New shortlist, e.g. Finance leads"
              aria-label="New shortlist name"
              maxLength={60}
              containerClassName="flex-1"
            />
            <Button type="submit" isLoading={create.isPending} className="h-11 shrink-0 rounded-xl">
              <Plus /> Create
            </Button>
          </form>
        </div>
      </AppDialog>
    </>
  );
};
