"use client";

import { AppDialog } from "@/components/shared/app-dialog";
import { CvViewer } from "@/components/shared/cv-viewer";
import type { CvFileMeta } from "@/types/candidate";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  fileUrl: string;
  htmlUrl: string;
  cv: CvFileMeta;
}

export const CvDialog = function ({ isOpen, onOpenChange, title, fileUrl, htmlUrl, cv }: Props) {
  return (
    <AppDialog isOpen={isOpen} onOpenChange={onOpenChange} title={title} size="document">
      {isOpen && <CvViewer fileUrl={fileUrl} htmlUrl={htmlUrl} cv={cv} frameClassName="h-[70dvh]" />}
    </AppDialog>
  );
};
