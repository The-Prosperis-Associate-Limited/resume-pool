import { z } from "zod";
import { acceptedTerms, passwordField, phone } from "@/schemas/auth";

export const MESSAGE_MAX = 2000;

export const listNameSchema = z.object({
  name: z.string().trim().min(1, "Give the shortlist a name").max(60, "Keep the name under 60 characters"),
});

export const savedSearchNameSchema = z.object({
  name: z.string().trim().min(1, "Give the search a name").max(60, "Keep the name under 60 characters"),
});

export const teamInviteSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
});

export const inviteAcceptSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(80),
  last_name: z.string().trim().min(1, "Last name is required").max(80),
  phone_no: phone,
  password: passwordField,
  accepted_terms: acceptedTerms,
});

export const hireMarkSchema = z.object({
  role_title: z.string().trim().max(80, "Keep the role under 80 characters"),
});

export const firstMessageSchema = z.object({
  body: z.string().trim().min(1, "Write a message").max(MESSAGE_MAX, "Keep the message under 2,000 characters"),
});

export const reportSchema = z
  .object({
    reason: z.string().min(1, "Choose what's wrong"),
    details: z.string().trim().max(1000, "Keep the details under 1,000 characters"),
  })
  .refine((data) => data.reason !== "OTHER" || !!data.details, { path: ["details"], message: "Tell us what's wrong" });

export type ListNameValues = z.infer<typeof listNameSchema>;
export type SavedSearchNameValues = z.infer<typeof savedSearchNameSchema>;
export type TeamInviteValues = z.infer<typeof teamInviteSchema>;
export type InviteAcceptValues = z.infer<typeof inviteAcceptSchema>;
export type HireMarkValues = z.infer<typeof hireMarkSchema>;
export type FirstMessageValues = z.infer<typeof firstMessageSchema>;
export type ReportValues = z.infer<typeof reportSchema>;

export const NOTE_MAX = 1000;

export const noteSchema = z.object({
  body: z.string().trim().min(1, "Write the note first").max(NOTE_MAX, `Keep the note under ${NOTE_MAX} characters`),
});

export type NoteValues = z.infer<typeof noteSchema>;
