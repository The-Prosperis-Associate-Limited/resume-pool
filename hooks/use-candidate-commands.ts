"use client";

import { EyeOff, FileUp, Pause, PenLine, Trophy, UserRound } from "lucide-react";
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

const STATUS: CommandItem[] = [
  { id: "pause", label: "Pause my profile", icon: Pause, href: "/candidate?do=pause", keywords: "hide break stop" },
  { id: "hired", label: "I've been hired", icon: Trophy, href: "/candidate?do=hired", keywords: "new job found work" },
];

export const useCandidateCommands = function (query: string) {
  const lower = query.trim().toLowerCase();
  const match = (item: CommandItem) => `${item.label} ${item.keywords}`.toLowerCase().includes(lower);
  const groups: CommandGroup[] = [
    { heading: "My profile", items: ACTIONS.filter(match) },
    { heading: "Status", items: STATUS.filter(match) },
  ];

  return { groups };
};
