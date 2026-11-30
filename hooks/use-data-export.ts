import { useState } from "react";
import api from "@/lib/api";
import { errorMessage } from "@/lib/handle-errors";
import { showToast } from "@/lib/show-toast";

export const useDataExport = (url: string) => {
  const [isExporting, setExporting] = useState(false);

  const download = async () => {
    setExporting(true);
    try {
      const { data } = await api.get<{ data: unknown }>(url);
      const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: "application/json" });
      const href = URL.createObjectURL(blob);
      const day = new Date().toISOString().slice(0, 10);
      Object.assign(document.createElement("a"), { href, download: `cvplace-my-data-${day}.json` }).click();
      URL.revokeObjectURL(href);
      showToast("success", "Your data is downloading");
    } catch (error) {
      showToast("error", errorMessage(error as Error));
    } finally {
      setExporting(false);
    }
  };

  return { download, isExporting };
};
