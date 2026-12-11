"use client";

import { Check, Eye, FileText, Lock, Mail, Phone, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Swap } from "@/components/motion/motion-primitives";
import { CandidatePreviewCard } from "@/components/onboarding/candidate-preview-card";
import { AppTabs } from "@/components/shared/app-tabs";
import { CvViewer } from "@/components/shared/cv-viewer";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { canWrite } from "@/lib/admin-ops";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { AVAILABILITY_LABELS, formatNaira, formatYears, JOB_TYPE_LABELS, WORK_MODE_LABELS } from "@/lib/onboarding";
import type { ReviewDetail } from "@/types/admin";
import type { APIResponse } from "@/types/response";
import { DriverNotice } from "./driver-notice";
import { ProfilePaper } from "./profile-paper";
import { ReviewDecision } from "./review-decision";
import { ReviewFacts } from "./review-facts";
import { Kbd } from "./review-queue";

type View = "cv" | "profile" | "preview";

const VIEWS: View[] = ["cv", "profile", "preview"];

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && !!target.closest("input, textarea, select, [contenteditable], [role=dialog]");

export const ReviewWorkspace = function ({ profileId }: { profileId: string }) {
  const { user } = useSession();
  const { data } = useGetData<APIResponse<ReviewDetail>>({ url: API_ENDPOINTS.admin.review(profileId), staleTime: 0 });
  const detail = data?.data;
  const [view, setView] = useState<View>("cv");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;
      const index = ["1", "2", "3"].indexOf(event.key);
      if (index !== -1) setView(VIEWS[index]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!detail) {
    return (
      <div className="grid gap-4 p-4 xl:h-full xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="h-[70vh] rounded-2xl xl:h-full" />
        <Skeleton className="h-[50vh] rounded-2xl xl:h-full" />
      </div>
    );
  }

  const first = detail.profile.personal.first_name ?? "the candidate";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] xl:h-full xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_380px]">
      <section aria-label="Candidate" className="bg-page min-w-0 xl:min-h-0 xl:overflow-y-auto">
        <div className="bg-page/90 sticky top-16 z-10 flex flex-wrap items-center justify-between gap-2.5 border-b px-3.5 py-2.5 backdrop-blur-md sm:px-5 xl:top-0">
          <AppTabs
            value={view}
            onValueChange={setView}
            tabs={[
              { value: "cv", label: "CV" },
              { value: "profile", label: "Profile" },
              { value: "preview", label: "Client preview" },
            ]}
          />
          <span className="text-muted-foreground hidden items-center gap-1 text-xs 2xl:flex">
            <Kbd>1</Kbd>
            <Kbd>2</Kbd>
            <Kbd>3</Kbd> to switch
          </span>
        </div>
        <div className="px-2.5 pt-4 pb-8 sm:px-5 sm:pt-6 sm:pb-10">
          <div className="mx-auto max-w-190">
            <DriverNotice
              publicRef={detail.profile.public_ref}
              driver={detail.driver}
              allowed={canWrite(user, "candidates")}
              backTo="/admin/reviews"
              className="mb-4"
            />
          </div>
          <Swap swapKey={view}>
            {view === "cv" ? (
              detail.profile.cv ? (
                <div className="mx-auto max-w-190 rounded-md bg-white p-2.5 shadow-sm sm:p-3">
                  <CvViewer
                    fileUrl={API_ENDPOINTS.admin.reviewCv(profileId)}
                    htmlUrl={API_ENDPOINTS.admin.reviewCvHtml(profileId)}
                    cv={detail.profile.cv}
                  />
                </div>
              ) : (
                <p className="text-muted-foreground p-10 text-center text-sm">This candidate has no CV.</p>
              )
            ) : view === "profile" ? (
              <div className="mx-auto grid max-w-190 gap-5">
                <ProfileFacts detail={detail} first={first} />
                <ProfilePaper profile={detail.profile} />
              </div>
            ) : (
              <ClientPreview detail={detail} />
            )}
          </Swap>
        </div>
      </section>

      <section
        aria-label="Decision"
        className="flex min-w-0 flex-col border-t bg-white xl:min-h-0 xl:border-t-0 xl:border-l"
      >
        <ReviewDecision
          key={profileId}
          profileId={profileId}
          detail={detail}
          readOnly={!canWrite(user, "reviews")}
          facts={<ReviewFacts detail={detail} />}
        />
      </section>
    </div>
  );
};

const ProfileFacts = function ({ detail, first }: { detail: ReviewDetail; first: string }) {
  const { profile, preview } = detail;
  const { preferences } = profile;
  const rows: [string, React.ReactNode][] = [
    ["Reference", profile.public_ref],
    ["Headline", profile.headline.headline ?? "–"],
    ["Experience", profile.experience.has_no_experience ? "None yet" : formatYears(preview.months_experience)],
    [
      "Location",
      [
        [profile.personal.city, profile.personal.state].filter(Boolean).join(", ") || "–",
        preferences.open_to_relocate && "will relocate",
      ]
        .filter(Boolean)
        .join(" · "),
    ],
    [
      "Job type",
      [
        ...preferences.job_types.map((type) => JOB_TYPE_LABELS[type]),
        ...preferences.work_modes.map((mode) => WORK_MODE_LABELS[mode]),
      ].join(" · ") || "–",
    ],
    [
      "Salary",
      preferences.salary_min !== null
        ? `${formatNaira(preferences.salary_min)} – ${formatNaira(preferences.salary_max ?? preferences.salary_min)}`
        : "–",
    ],
    ["Availability", preferences.availability ? AVAILABILITY_LABELS[preferences.availability] : "–"],
    [
      "Skills",
      profile.skills.skills.length ? (
        <span className="flex flex-wrap gap-1.5">
          {profile.skills.skills.map((skill) => (
            <span key={skill} className="bg-page rounded-md border px-2 py-0.5 text-xs font-semibold">
              {skill}
            </span>
          ))}
        </span>
      ) : (
        "–"
      ),
    ],
    [
      "Hidden from",
      profile.privacy.hidden_companies.length ? (
        profile.privacy.hidden_companies.map((company) => company.name).join(", ")
      ) : (
        <span className="text-muted-foreground font-semibold">No companies</span>
      ),
    ],
  ];

  return (
    <div className="overflow-hidden rounded-[18px] border bg-white shadow-xs">
      <div className="flex items-start justify-between gap-3 p-4 sm:px-5">
        <div>
          <h3 className="text-[15px] font-bold">What {first} entered</h3>
          <p className="text-muted-foreground text-[12.5px]">Onboarding answers, as submitted</p>
        </div>
        <StatusBadge status={profile.status} />
      </div>
      <dl className="grid grid-cols-[110px_minmax(0,1fr)] text-[13px] sm:grid-cols-[150px_minmax(0,1fr)]">
        {rows.map(([label, value]) => (
          <div key={label} className="border-line-2 contents [&>*]:border-t [&>*]:px-3.5 [&>*]:py-2.5 sm:[&>*]:px-5">
            <dt className="text-muted-foreground font-semibold">{label}</dt>
            <dd className="font-bold break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

const LOCKED: [string, typeof UserRound][] = [
  ["Name", UserRound],
  ["Phone", Phone],
  ["Email", Mail],
  ["Full CV", FileText],
];

const ClientPreview = function ({ detail }: { detail: ReviewDetail }) {
  return (
    <div className="mx-auto grid max-w-115 gap-3">
      <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs font-semibold">
        <Eye className="size-3.5" /> The card clients will browse once approved
      </p>
      <CandidatePreviewCard preview={detail.preview} showHiddenList={false} />
      <div className="grid gap-2 rounded-[18px] border bg-white p-4 shadow-xs">
        <p className="text-brand-700 flex items-center gap-1.5 text-xs font-bold">
          <Lock className="size-3.5" /> Locked until a subscribed company unlocks
        </p>
        {LOCKED.map(([label, Icon], index) => (
          <p key={label} className="text-muted-foreground flex items-center gap-2 text-xs">
            <Icon className="size-3.5" />
            <span className="w-14 font-semibold">{label}</span>
            <span aria-hidden className="bg-line-2 h-2.5 rounded-full" style={{ width: `${7.5 + index * 1.1}rem` }} />
          </p>
        ))}
        {detail.profile.privacy.hidden_companies.length > 0 && (
          <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
            <Check className="text-success size-3.5" /> Never shown to{" "}
            {detail.profile.privacy.hidden_companies.map((company) => company.name).join(", ")}
          </p>
        )}
      </div>
    </div>
  );
};
