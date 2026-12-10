"use client";

import { Search, SearchCheck } from "lucide-react";
import type { CommandGroup } from "@/components/layout/command-menu";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { fromSavedQuery, writePoolQuery } from "@/lib/pool";
import type { APIResponse } from "@/types/response";
import type { SavedSearch } from "@/types/workspace";

export const useClientCommands = function (query: string) {
  const { data } = useGetData<APIResponse<SavedSearch[]>>({
    url: API_ENDPOINTS.client.savedSearches,
    staleTime: 60_000,
    silentErrors: true,
  });
  const typed = query.trim();
  const lower = typed.toLowerCase();

  const groups: CommandGroup[] = [
    {
      heading: "Search talent",
      items: typed
        ? [
            {
              id: "search-typed",
              label: `Search the pool for “${typed}”`,
              icon: Search,
              href: `/dashboard/search?q=${encodeURIComponent(typed)}`,
            },
          ]
        : [],
    },
    {
      heading: "Saved searches",
      items: (data?.data ?? [])
        .filter((search) => !lower || search.name.toLowerCase().includes(lower))
        .slice(0, 6)
        .map((search) => {
          const params = writePoolQuery(fromSavedQuery(search.query));
          return {
            id: `saved-${search.id}`,
            label: search.name,
            hint: search.new_count ? `${search.new_count} new` : undefined,
            icon: SearchCheck,
            href: `/dashboard/search${params ? `?${params}` : ""}`,
          };
        }),
    },
  ];

  return { groups };
};
