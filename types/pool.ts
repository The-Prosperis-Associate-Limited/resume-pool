import type { Availability, CandidatePreview, JobType, WorkMode } from "@/types/candidate";

export type PoolSort = "match" | "newest" | "experience";

export interface UnlockIdentity {
  name: string | null;
  photo_url: string | null;
  unlocked_at: string;
  unlocked_by: string | null;
  unlocked_by_you: boolean;
}

export interface PoolCandidate extends CandidatePreview {
  match: number | null;
  identity?: UnlockIdentity | null;
}

export interface PoolInsights {
  new_since_yesterday: number;
  median_salary: number | null;
  salary_histogram: { from: number; to: number; buckets: number[] } | null;
}

export interface FacetCount<T extends string = string> {
  value: T;
  count: number;
}

export interface PoolFacets {
  jobTypes: FacetCount<JobType>[];
  workModes: FacetCount<WorkMode>[];
  availability: FacetCount<Availability>[];
  certifications: FacetCount[];
}

export interface PoolSearchResponse {
  message: string;
  data: PoolCandidate[];
  total: number;
  page: number;
  totalPages: number;
  sort: PoolSort;
  facets: PoolFacets;
  insights: PoolInsights | null;
}
