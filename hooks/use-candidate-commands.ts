"use client";

import { EyeOff, FileUp, PenLine, UserRound } from "lucide-react";
import type { CommandGroup, CommandItem } from "@/components/layout/command-menu";

const ACTIONS: CommandItem[] = [
  {
    id: "edit",
    label: "Edit my profile",
    icon: PenLine,
    href: "/candidate/onboarding/review",
    keywords: "update details",
  },
  { id: "cv", label: "Replace my CV", icon: FileUp, href: "/candidate/onboarding/cv", keywords: "upload resume" },
  {
    id: "hide",
    label: "Hide my profile from a company",
    icon: EyeOff,
    href: "/candidate/onboarding/privacy",
    keywords: "block employer",
  },
  {
    id: "personal",
    label: "Change my photo or contact details",
    icon: UserRound,
    href: "/candidate/onboarding/personal",
    keywords: "phone email picture",
  },
];

export const useCandidateCommands = function (query: string) {
  const lower = query.trim().toLowerCase();
  const items = ACTIONS.filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(lower));
  const groups: CommandGroup[] = [{ heading: "My profile", items }];

  return { groups };
};
