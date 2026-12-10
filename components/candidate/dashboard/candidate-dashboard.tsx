"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { CandidateProfileResponse } from "@/types/candidate";
import type { CandidateDashboard as Dashboard } from "@/types/dashboard";
import type { APIResponse } from "@/types/response";
import { HireRequests } from "../hire-requests";
import { ActivityChart } from "./activity-chart";
import { FunnelCard, HeatmapCard, SearchTermsCard } from "./insight-cards";
import { EditProfile, HiddenFrom, NextCheck, ProfileStrength, RecentActivity, WhoUnlocked } from "./side-cards";
import { StatTiles } from "./stat-tiles";
import { StatusHero } from "./status-hero";
import { StillLookingBanner } from "./still-looking-banner";

export const CandidateDashboard = function ({ profile }: { profile: CandidateProfileResponse }) {
  const { data } = useGetData<APIResponse<Dashboard>>({ url: API_ENDPOINTS.candidate.dashboard, staleTime: 0 });
  const dashboard = data?.data;

  if (!dashboard) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-60 rounded-[22px]" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-32 rounded-[18px]" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-80 rounded-[18px]" />
          <Skeleton className="h-80 rounded-[18px]" />
        </div>
      </div>
    );
  }

  const inPool = dashboard.status === "LIVE";
  const listed = dashboard.status !== "REMOVED";

  return (
    <Stagger step={0.06} className="grid grid-cols-[minmax(0,1fr)] gap-4.5">
      <div className="grid gap-4 empty:hidden">
        <HireRequests />
      </div>
      {inPool && dashboard.still_looking && (
        <StaggerItem>
          <StillLookingBanner question={dashboard.still_looking} />
        </StaggerItem>
      )}
      <StaggerItem>
        <StatusHero dashboard={dashboard} preview={profile.preview} firstName={profile.profile.personal.first_name} />
      </StaggerItem>
      <StaggerItem>
        <StatTiles stats={dashboard.stats} activity={dashboard.activity} />
      </StaggerItem>
      <div className="grid items-start gap-4.5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4.5">
          <StaggerItem>
            <ActivityChart activity={dashboard.activity} />
          </StaggerItem>
          <div className="grid gap-4.5 md:grid-cols-2">
            <StaggerItem>
              <FunnelCard funnel={dashboard.funnel} />
            </StaggerItem>
            <StaggerItem>
              <HeatmapCard heatmap={dashboard.heatmap} />
            </StaggerItem>
          </div>
          <StaggerItem>
            <WhoUnlocked dashboard={dashboard} />
          </StaggerItem>
          {listed && (
            <StaggerItem>
              <EditProfile />
            </StaggerItem>
          )}
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4.5 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)]">
          <StaggerItem>
            <ProfileStrength strength={dashboard.strength} />
          </StaggerItem>
          <StaggerItem>
            <SearchTermsCard searchTerms={dashboard.search_terms} />
          </StaggerItem>
          <StaggerItem>
            <RecentActivity />
          </StaggerItem>
          <StaggerItem>
            <HiddenFrom companies={dashboard.hidden_companies} />
          </StaggerItem>
          {inPool && !dashboard.still_looking && (
            <StaggerItem className="md:col-span-2 xl:col-span-1">
              <NextCheck at={dashboard.next_check_at} />
            </StaggerItem>
          )}
        </div>
      </div>
    </Stagger>
  );
};
