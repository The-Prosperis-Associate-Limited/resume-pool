"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { queryClient } from "@/lib/utils";

interface Props {
  prefix: string;
  extraKeys?: string[];
}

// A live message refetches every query under the surface's messages prefix, so open threads, inboxes and badges stay in step.
export const useLiveMessages = function ({ prefix, extraKeys = [] }: Props) {
  const keys = extraKeys.join("|");

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const refresh = () => {
      const extras = keys ? keys.split("|") : [];
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = String(query.queryKey[0] ?? "");
          return key.startsWith(prefix) || extras.includes(key);
        },
      });
    };

    socket.on("message", refresh);
    return () => {
      socket.off("message", refresh);
    };
  }, [prefix, keys]);
};
