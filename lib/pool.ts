import { API_ENDPOINTS } from "@/lib/endpoints";
import { formatNaira, JOB_TYPE_LABELS, WORK_MODE_LABELS } from "@/lib/onboarding";
import type { Availability, JobType, WorkMode } from "@/types/candidate";
import type { PoolSort } from "@/types/pool";

export const PAGE_SIZE = 12;

export const EXPERIENCE_BANDS = [
  { key: "0-2", label: "0–2", chip: "0–2 yrs", min: 0, max: 2 },
  { key: "3-7", label: "3–7", chip: "3–7 yrs", min: 3, max: 7 },
  { key: "8+", label: "8+", chip: "8+ yrs", min: 8, max: undefined },
] as const;

export const AVAILABILITY_BUCKETS: { key: string; label: string; values: Availability[] }[] = [
  { key: "now", label: "Immediately", values: ["IMMEDIATELY"] },
  { key: "month", label: "Within 1 month", values: ["TWO_WEEKS", "ONE_MONTH"] },
  { key: "later", label: "1–3 months", values: ["TWO_MONTHS", "THREE_MONTHS"] },
];

export const SALARY_STEP = 50_000;
export const SALARY_CEILING = 3_000_000;

export const SORT_LABELS: Record<PoolSort, string> = {
  match: "Best match",
  newest: "Newest",
  experience: "Most experienced",
};

export interface PoolQuery {
  q: string;
  location: string;
  relocate: boolean;
  hideHired: boolean;
  exp: string;
  salary: [number, number] | null;
  jobTypes: JobType[];
  workModes: WorkMode[];
  availability: string[];
  certifications: string[];
  skills: string[];
  sort: PoolSort | "";
}

const csv = (value: string | null) =>
  (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const readPoolQuery = (params: URLSearchParams): PoolQuery => {
  const [low, high] = csv(params.get("salary")).map(Number);
  const sort = params.get("sort");

  return {
    q: params.get("q") ?? "",
    location: params.get("location") ?? "",
    relocate: params.get("relocate") === "1",
    hideHired: params.get("hide_hired") === "1",
    exp: EXPERIENCE_BANDS.some((band) => band.key === params.get("exp")) ? (params.get("exp") as string) : "",
    salary: Number.isFinite(low) && Number.isFinite(high) && low <= high ? [low, high] : null,
    jobTypes: csv(params.get("job_types")) as JobType[],
    workModes: csv(params.get("work_modes")) as WorkMode[],
    availability: csv(params.get("availability")).filter((key) =>
      AVAILABILITY_BUCKETS.some((bucket) => bucket.key === key),
    ),
    certifications: csv(params.get("certifications")),
    skills: csv(params.get("skills")),
    sort: sort === "match" || sort === "newest" || sort === "experience" ? sort : "",
  };
};

export const writePoolQuery = (query: PoolQuery) => {
  const params = new URLSearchParams();
  const set = (key: string, value: string) => value && params.set(key, value);

  set("q", query.q.trim());
  set("location", query.location.trim());
  if (query.relocate) params.set("relocate", "1");
  if (query.hideHired) params.set("hide_hired", "1");
  set("exp", query.exp);
  if (query.salary) params.set("salary", query.salary.join(","));
  set("job_types", query.jobTypes.join(","));
  set("work_modes", query.workModes.join(","));
  set("availability", query.availability.join(","));
  set("certifications", query.certifications.join(","));
  set("skills", query.skills.join(","));
  set("sort", query.sort);

  return params.toString();
};

export type PoolApiQuery = Record<string, string>;

export const poolApiParams = (query: PoolQuery): PoolApiQuery => {
  const params: PoolApiQuery = {};
  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== "") params[key] = String(value);
  };
  const band = EXPERIENCE_BANDS.find((entry) => entry.key === query.exp);

  set("q", query.q.trim());
  set("location", query.location.trim());
  if (query.location.trim() && query.relocate) params.include_relocating = "true";
  if (query.hideHired) params.hide_hired = "true";
  set("min_years", band?.min);
  set("max_years", band?.max);
  if (query.salary) {
    set("salary_min", query.salary[0] || undefined);
    set("salary_max", query.salary[1] >= SALARY_CEILING ? undefined : query.salary[1]);
  }
  set("job_types", query.jobTypes.join(","));
  set("work_modes", query.workModes.join(","));
  set(
    "availability",
    AVAILABILITY_BUCKETS.filter((bucket) => query.availability.includes(bucket.key))
      .flatMap((bucket) => bucket.values)
      .join(","),
  );
  set("certifications", query.certifications.join(","));
  set("skills", query.skills.join(","));
  set("sort", query.sort);

  return params;
};

export const poolApiUrl = (query: PoolQuery, page: number) =>
  `${API_ENDPOINTS.pool.candidates}?${new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), ...poolApiParams(query) })}`;

// The search page and the CV page share this key, so the CV page can step through the results already loaded.
export const poolQueryKey = (query: PoolQuery) => ["pool", poolApiUrl(query, 1)] as const;

export const fromSavedQuery = (saved: PoolApiQuery): PoolQuery => {
  const min = saved.min_years === undefined ? undefined : Number(saved.min_years);
  const max = saved.max_years === undefined ? undefined : Number(saved.max_years);
  const band = EXPERIENCE_BANDS.find((entry) => entry.min === min && entry.max === max);
  const availability = csv(saved.availability ?? null);
  const sort = saved.sort;

  return {
    ...EMPTY_QUERY,
    q: saved.q ?? "",
    location: saved.location ?? "",
    relocate: saved.include_relocating === "true",
    hideHired: saved.hide_hired === "true",
    exp: band?.key ?? "",
    salary:
      saved.salary_min !== undefined || saved.salary_max !== undefined
        ? [Number(saved.salary_min ?? 0), Number(saved.salary_max ?? SALARY_CEILING)]
        : null,
    jobTypes: csv(saved.job_types ?? null) as JobType[],
    workModes: csv(saved.work_modes ?? null) as WorkMode[],
    availability: AVAILABILITY_BUCKETS.filter((bucket) =>
      bucket.values.some((value) => availability.includes(value)),
    ).map((bucket) => bucket.key),
    certifications: csv(saved.certifications ?? null),
    skills: csv(saved.skills ?? null),
    sort: sort === "match" || sort === "newest" || sort === "experience" ? sort : "",
  };
};

export const queryChips = (query: PoolQuery): { key: string; label: string; clear: Partial<PoolQuery> }[] => [
  ...(query.q ? [{ key: "q", label: `“${query.q}”`, clear: { q: "" } }] : []),
  ...(query.location
    ? [
        {
          key: "loc",
          label: query.relocate ? `${query.location} + relocating` : query.location,
          clear: { location: "", relocate: false },
        },
      ]
    : []),
  ...(query.hideHired ? [{ key: "hired", label: "Hiding hired", clear: { hideHired: false } }] : []),
  ...(query.exp
    ? [
        {
          key: "exp",
          label: EXPERIENCE_BANDS.find((band) => band.key === query.exp)?.chip ?? query.exp,
          clear: { exp: "" },
        },
      ]
    : []),
  ...(query.salary ? [{ key: "salary", label: salaryLabel(query.salary), clear: { salary: null } }] : []),
  ...query.jobTypes.map((value) => ({
    key: `jt-${value}`,
    label: JOB_TYPE_LABELS[value],
    clear: { jobTypes: query.jobTypes.filter((entry) => entry !== value) },
  })),
  ...query.workModes.map((value) => ({
    key: `wm-${value}`,
    label: WORK_MODE_LABELS[value],
    clear: { workModes: query.workModes.filter((entry) => entry !== value) },
  })),
  ...query.availability.map((key) => ({
    key: `av-${key}`,
    label: AVAILABILITY_BUCKETS.find((bucket) => bucket.key === key)?.label ?? key,
    clear: { availability: query.availability.filter((entry) => entry !== key) },
  })),
  ...query.certifications.map((name) => ({
    key: `c-${name}`,
    label: name,
    clear: { certifications: query.certifications.filter((entry) => entry !== name) },
  })),
  ...query.skills.map((name) => ({
    key: `s-${name}`,
    label: name,
    clear: { skills: query.skills.filter((entry) => entry !== name) },
  })),
];

export const salaryLabel = ([low, high]: [number, number]) =>
  `${formatNaira(low)} – ${high >= SALARY_CEILING ? `${formatNaira(SALARY_CEILING)}+` : formatNaira(high)}`;

export const EMPTY_QUERY: PoolQuery = {
  q: "",
  location: "",
  relocate: false,
  hideHired: false,
  exp: "",
  salary: null,
  jobTypes: [],
  workModes: [],
  availability: [],
  certifications: [],
  skills: [],
  sort: "",
};

export const formatDuration = (months: number) => {
  if (months < 1) return "Under a month";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} yr${years === 1 ? "" : "s"}`, rest && `${rest} mo${rest === 1 ? "" : "s"}`]
    .filter(Boolean)
    .join(" ");
};

export const listedAgo = (iso: string | null) => {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Listed today";
  if (days === 1) return "Listed yesterday";
  if (days < 7) return `Listed ${days} days ago`;
  if (days < 30) return `Listed ${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`;
  return `Listed ${new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`;
};
