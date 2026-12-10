"use client";

import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppTabs } from "@/components/shared/app-tabs";
import { PageHeader } from "@/components/shared/page-header";
import { useBillingSummary } from "@/hooks/use-billing-summary";
import { useGetData } from "@/hooks/use-get-data";
import { useSession } from "@/hooks/use-session";
import { useWorkspaceSummary } from "@/hooks/use-workspace-summary";
import { formatCount } from "@/lib/dashboard";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { BillingOverview } from "@/types/billing";
import type { CompanyThread } from "@/types/messaging";
import type { APIResponse, PaginatedResponse } from "@/types/response";
import type { SavedSearch, Shortlist, Team, WorkspaceHome, WorkspacePeriod, WorkspacePicks } from "@/types/workspace";
import {
  HomeKpis,
  MessagesCard,
  PicksCard,
  PlanCard,
  SavedAlertsCard,
  ShortlistFolders,
  TeamActivity,
  TeammateUnlocks,
} from "./home-cards";
import { TodayCard } from "./today-card";

const PERIODS: { value: WorkspacePeriod; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "7 days" },
  { value: "month", label: "30 days" },
];

const today = () =>
  new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" });

export const ClientHome = function () {
  const [period, setPeriod] = useState<WorkspacePeriod>("today");
  const { user } = useSession();
  const summary = useWorkspaceSummary();
  const { summary: billing } = useBillingSummary();
  const isOwner = user?.client_account?.role !== "MEMBER";

  const { data: home } = useGetData<APIResponse<WorkspaceHome>>({
    url: API_ENDPOINTS.client.workspaceHome(period),
    staleTime: 30_000,
    keepPrevious: true,
  });
  const { data: picks } = useGetData<APIResponse<WorkspacePicks>>({
    url: API_ENDPOINTS.client.workspacePicks,
    staleTime: 5 * 60_000,
  });
  const { data: searches } = useGetData<APIResponse<SavedSearch[]>>({ url: API_ENDPOINTS.client.savedSearches });
  const { data: lists } = useGetData<APIResponse<Shortlist[]>>({ url: API_ENDPOINTS.client.shortlists });
  const { data: threads } = useGetData<PaginatedResponse<CompanyThread>>({ url: API_ENDPOINTS.client.messagesPage(1) });
  const { data: overview } = useGetData<APIResponse<BillingOverview>>({ url: API_ENDPOINTS.client.billing });
  const { data: team } = useGetData<APIResponse<Team>>({ url: API_ENDPOINTS.client.team });

  const fresh = summary?.saved_search_new ?? 0;
  const company = user?.client_account?.company?.name;

  return (
    <Stagger step={0.06} className="grid grid-cols-[minmax(0,1fr)] gap-4.5">
      <StaggerItem>
        <PageHeader
          eyebrow={today()}
          title={`Welcome back${user?.first_name ? `, ${user.first_name}` : ""}`}
          description={
            fresh > 0
              ? `${formatCount(fresh)} new candidate${fresh === 1 ? "" : "s"} match your saved searches since you last looked.`
              : company
                ? `${company}'s hiring workspace.`
                : "Your hiring workspace."
          }
        >
          <AppTabs tabs={PERIODS} value={period} onValueChange={setPeriod} />
        </PageHeader>
      </StaggerItem>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4.5 xl:grid-cols-[1.35fr_1fr]">
        <StaggerItem>
          <TodayCard billing={billing} todayByMember={home?.data.today_by_member} isOwner={isOwner} />
        </StaggerItem>
        <StaggerItem>
          <SavedAlertsCard searches={searches?.data} />
        </StaggerItem>
      </div>

      <StaggerItem>
        <HomeKpis home={home?.data} period={period} />
      </StaggerItem>

      <StaggerItem>
        <PicksCard picks={picks?.data} />
      </StaggerItem>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4.5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4.5">
          <StaggerItem>
            <TeammateUnlocks home={home?.data} allowance={billing?.quota?.allowance ?? null} />
          </StaggerItem>
          <StaggerItem>
            <ShortlistFolders lists={lists?.data} />
          </StaggerItem>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4.5 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)]">
          <StaggerItem>
            <MessagesCard threads={threads?.data} />
          </StaggerItem>
          <StaggerItem>
            <TeamActivity activity={home?.data.activity} />
          </StaggerItem>
          <StaggerItem className="md:col-span-2 xl:col-span-1">
            <PlanCard current={overview ? overview.data.current : undefined} team={team?.data} />
          </StaggerItem>
        </div>
      </div>
    </Stagger>
  );
};
