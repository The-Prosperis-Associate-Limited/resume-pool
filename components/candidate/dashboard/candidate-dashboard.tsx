"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { CandidatePreviewCard, PreviewLabel } from "@/components/onboarding/candidate-preview-card";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { CandidateProfileResponse } from "@/types/candidate";
import type { CandidateDashboard as Dashboard } from "@/types/dashboard";
import type { APIResponse } from "@/types/response";
import { HireRequests } from "../hire-requests";
import { ActivityChart } from "./activity-chart";
import { EditProfile, HiddenFrom, KeepFresh, ProfileStrength, WhoUnlocked } from "./side-cards";
import { StatTiles } from "./stat-tiles";
import { StatusHero } from "./status-hero";
import { StillLookingBanner } from "./still-looking-banner";

export const CandidateDashboard = function ({ profile }: { profile: CandidateProfileResponse }) {
  const { data } = useGetData<APIResponse<Dashboard>>({ url: API_ENDPOINTS.candidate.dashboard, staleTime: 0 });
  const dashboard = data?.data;

  if (!dashboard) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-44 rounded-2xl" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const inPool = dashboard.status === "LIVE";

  return (
    <Stagger step={0.06} className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="grid gap-4 empty:hidden">
        <HireRequests />
      </div>
      {inPool && dashboard.still_looking && (
        <StaggerItem>
          <StillLookingBanner question={dashboard.still_looking} />
        </StaggerItem>
      )}
      <StaggerItem>
        <StatusHero dashboard={dashboard} />
      </StaggerItem>
      <StaggerItem>
        <StatTiles stats={dashboard.stats} />
      </StaggerItem>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <StaggerItem>
            <ActivityChart activity={dashboard.activity} />
          </StaggerItem>
          <StaggerItem>
            <WhoUnlocked dashboard={dashboard} />
          </StaggerItem>
          {dashboard.status !== "REMOVED" && (
            <StaggerItem>
              <EditProfile />
            </StaggerItem>
          )}
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <StaggerItem>
            <ProfileStrength strength={dashboard.strength} />
          </StaggerItem>
          <StaggerItem>
            <HiddenFrom companies={dashboard.hidden_companies} />
          </StaggerItem>
          <StaggerItem>
            <PreviewLabel />
            <CandidatePreviewCard preview={profile.preview} status={profile.profile.status} />
          </StaggerItem>
          {inPool && (
            <StaggerItem>
              <KeepFresh />
            </StaggerItem>
          )}
        </div>
      </div>
    </Stagger>
  );
};
