"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Folder, PenLine, SendHorizontal, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormInput } from "@/components/form/form-input";
import { AnonAvatar } from "@/components/illustrations/anon-avatar";
import { CardHead } from "@/components/shared/card-head";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ShortlistPicker } from "@/components/workspace/shortlist-picker";
import { useGetData } from "@/hooks/use-get-data";
import { useSubmitData } from "@/hooks/use-submit-data";
import { relativeTime } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { fadeUp } from "@/lib/motion";
import { formatYears } from "@/lib/onboarding";
import { NOTE_MAX, noteSchema, type NoteValues } from "@/schemas/workspace";
import type { PoolCandidate } from "@/types/pool";
import type { APIResponse } from "@/types/response";
import type { CandidateNote, Shortlist } from "@/types/workspace";
import { titleOf } from "./pool-result-card";

export const ShortlistsCard = function ({ publicRef }: { publicRef: string }) {
  const { data } = useGetData<APIResponse<Shortlist[]>>({
    url: API_ENDPOINTS.client.shortlistsFor(publicRef),
    staleTime: 0,
  });
  const on = data?.data.filter((list) => list.contains);

  return (
    <Card className="gap-0 p-5">
      <CardHead title="Shortlists" aside={<ShortlistPicker publicRef={publicRef} variant="soft" size="sm" />} />
      {!on ? (
        <Skeleton className="mt-3 h-7 w-40 rounded-full" />
      ) : on.length === 0 ? (
        <p className="text-muted-foreground mt-2 text-[13px]">Not on any of your team&apos;s shortlists yet.</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {on.map((list) => (
            <Link
              key={list.id}
              href={`/dashboard/shortlists/${list.id}`}
              className="border-brand-200 bg-brand-50 text-brand-700 inline-flex h-7 items-center gap-1.5 rounded-full border px-2.75 text-xs font-semibold"
            >
              <Folder className="size-3.5" /> {list.name}
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
};

const NoteItem = function ({ note }: { note: CandidateNote }) {
  const [confirming, setConfirming] = useState(false);
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.client.note(note.id),
    method: "delete",
    onSuccessMessage: "Note deleted",
    onSuccess: () => setConfirming(false),
  });
  const author = note.is_mine ? "You" : (note.author?.split(/\s+/)[0] ?? "Former member");

  return (
    <motion.li
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit="exit"
      className="bg-page group rounded-[12px] p-3 text-[13px]"
    >
      <div className="flex items-center gap-2">
        <InitialsAvatar name={note.author ?? "?"} src={note.author_photo_url} size="xs" round />
        <b className="text-xs">{author}</b>
        <span className="text-subtle text-[11px]">{relativeTime(note.created_at)}</span>
        {note.can_delete && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Delete note"
            className="ml-auto opacity-60 group-hover:opacity-100 focus-visible:opacity-100"
            onClick={() => setConfirming(true)}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      <p className="text-ink-2 mt-2 break-words whitespace-pre-line">{note.body}</p>
      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title="Delete this note?"
        description="Your team won't see it any more. This can't be undone."
        confirmLabel="Delete note"
        confirmVariant="destructive"
        icon={Trash2}
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </motion.li>
  );
};

export const TeamNotesCard = function ({ publicRef }: { publicRef: string }) {
  const { data } = useGetData<APIResponse<CandidateNote[]>>({
    url: API_ENDPOINTS.client.notes(publicRef),
    staleTime: 0,
  });
  const notes = data?.data;
  const { control, handleSubmit, reset, formState } = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { body: "" },
  });
  const add = useSubmitData<NoteValues>({
    url: API_ENDPOINTS.client.notes(publicRef),
    onSuccessMessage: "Note added",
    onSuccess: () => reset(),
  });

  return (
    <Card className="gap-0 p-5">
      <CardHead title="Team notes" sub="Only your team sees these. The candidate never does." />
      {!notes ? (
        <Skeleton className="mt-3 h-16 rounded-[12px]" />
      ) : notes.length === 0 ? (
        <p className="text-muted-foreground mt-3 text-[13px]">No notes yet. Leave one for whoever looks next.</p>
      ) : (
        <ul className="mt-3 grid max-h-80 grid-cols-[minmax(0,1fr)] gap-2 overflow-y-auto">
          <AnimatePresence initial={false}>
            {notes.map((note) => (
              <NoteItem key={note.id} note={note} />
            ))}
          </AnimatePresence>
        </ul>
      )}
      <form onSubmit={handleSubmit((values) => add.mutate(values))} className="mt-3 flex items-start gap-2" noValidate>
        <FormInput<NoteValues>
          control={control}
          errors={formState.errors}
          name="body"
          icon={PenLine}
          placeholder="Add a note for your team…"
          aria-label="Note for your team"
          maxLength={NOTE_MAX}
          containerClassName="flex-1"
        />
        <Button type="submit" size="icon" aria-label="Add note" isLoading={add.isPending}>
          <SendHorizontal />
        </Button>
      </form>
    </Card>
  );
};

export const SimilarCard = function ({ publicRef, basePath }: { publicRef: string; basePath: string }) {
  const { data } = useGetData<APIResponse<PoolCandidate[]>>({
    url: API_ENDPOINTS.pool.similar(publicRef),
    silentErrors: true,
  });
  const similar = data?.data;

  if (similar && similar.length === 0) return null;

  return (
    <Card className="gap-0 p-5">
      <CardHead title="Similar candidates" />
      {!similar ? (
        <div className="mt-3 grid gap-2.5">
          {Array.from({ length: 2 }, (_, index) => (
            <Skeleton key={index} className="h-11 rounded-[12px]" />
          ))}
        </div>
      ) : (
        <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-1">
          {similar.map((candidate) => (
            <li key={candidate.public_ref}>
              <Link
                href={`${basePath}/${candidate.public_ref}`}
                className="hover:bg-page -mx-2 flex items-center gap-3 rounded-[12px] px-2 py-2 transition-colors"
              >
                <AnonAvatar className="size-7.5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[13px]">{titleOf(candidate)}</b>
                  <span className="text-muted-foreground block truncate text-xs">
                    {formatYears(candidate.months_experience)} · {candidate.location.city ?? candidate.location.state}
                  </span>
                </span>
                {candidate.match !== null && (
                  <span className="bg-brand-50 text-brand-700 rounded-full px-2 py-0.5 text-[11.5px] font-bold">
                    {candidate.match}%
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};
