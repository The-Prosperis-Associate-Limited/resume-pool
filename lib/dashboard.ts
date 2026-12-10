import type { WeeklyStat } from "@/types/dashboard";

export const formatCount = (value: number) => value.toLocaleString("en-NG");

export const weekTrend = (stat: Pick<WeeklyStat, "last_7_days" | "previous_7_days">) => {
  if (stat.previous_7_days === 0) {
    return stat.last_7_days > 0
      ? { tone: "up" as const, label: `${formatCount(stat.last_7_days)} this week` }
      : { tone: "flat" as const, label: "None this week yet" };
  }
  const change = Math.round(((stat.last_7_days - stat.previous_7_days) / stat.previous_7_days) * 100);
  if (change === 0) return { tone: "flat" as const, label: "Same as last week" };
  return { tone: change > 0 ? ("up" as const) : ("down" as const), label: `${Math.abs(change)}% vs last week` };
};

export const relativeTime = (iso: string) => {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export const greeting = (now = new Date()) => {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

// Where to go to finish each strength item; the keys come from the server's strength list.
export const STRENGTH_STEP: Record<string, string> = {
  cv: "/candidate/onboarding/cv",
  roles: "/candidate/onboarding/headline",
  summary: "/candidate/onboarding/headline",
  achievements: "/candidate/onboarding/experience",
  skills: "/candidate/onboarding/skills",
  languages: "/candidate/onboarding/skills",
  salary: "/candidate/onboarding/preferences",
  certification: "/candidate/onboarding/education",
};

export const isWithin = (iso: string, ms: number) => Date.now() - new Date(iso).getTime() < ms;
