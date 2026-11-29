import type { AnyThread, MessageSide } from "@/types/messaging";

export interface Counterpart {
  name: string;
  sub: string | null;
  photoUrl: string | null;
  kind: "person" | "company";
}

export interface MessagingSurface {
  side: MessageSide;
  basePath: string;
  prefix: string;
  listUrl: (page: number) => string;
  threadUrl: (id: string) => string;
  sendUrl: (id: string) => string;
  counterpart: (thread: AnyThread) => Counterpart;
  extraKeys?: string[];
}

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const dayLabel = (iso: string) => {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (sameDay(date, today)) return "Today";
  if (sameDay(date, yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(date.getFullYear() !== today.getFullYear() && { year: "numeric" }),
  });
};

export const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const inboxTime = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  return sameDay(date, new Date())
    ? timeLabel(iso)
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export const isSameDay = (a: string, b: string) => sameDay(new Date(a), new Date(b));
