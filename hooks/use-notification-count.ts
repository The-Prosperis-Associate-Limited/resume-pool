"use client";

import { useEffect } from "react";
import { useGetData } from "@/hooks/use-get-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { getSocket } from "@/lib/socket";
import { queryClient } from "@/lib/utils";
import type { APIResponse } from "@/types/response";

// A live notification refetches the notification lists and any surface keys it can change (a status change moves the dashboard).
export const useNotificationCount = function (extraKeys: string[] = []) {
  const keys = extraKeys.join("|");
  const { data } = useGetData<APIResponse<{ count: number }>>({
    url: API_ENDPOINTS.notifications.unreadCount,
    staleTime: 30_000,
    refetchInterval: 60_000,
    silentErrors: true,
  });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const refresh = () => {
      const extras = keys ? keys.split("|") : [];
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = String(query.queryKey[0] ?? "");
          return key.startsWith(API_ENDPOINTS.notifications.prefix) || extras.includes(key);
        },
      });
    };

    socket.on("notification", refresh);
    return () => {
      socket.off("notification", refresh);
    };
  }, [keys]);

  return data?.data.count;
};
