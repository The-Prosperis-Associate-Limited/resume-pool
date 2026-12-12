"use client";

import { useQuery } from "@tanstack/react-query";
import { Eye, ImageOff, Sparkles, UserRound } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

import { Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { AppDialog } from "@/components/shared/app-dialog";
import { CvSheetSkeleton } from "@/components/shared/cv-sheet-skeleton";
import { PdfPages } from "@/components/shared/pdf-pages";
import { PdfThumb } from "@/components/shared/pdf-thumb";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import api from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CvTemplate } from "@/types/candidate";

const OPTIONS: { value: CvTemplate; title: string; sub: string; photo: boolean }[] = [
  { value: "PROFESSIONAL", title: "Professional", sub: "Classic, leads with your experience", photo: true },
  { value: "MODERN", title: "Modern", sub: "Two columns, skills down the side", photo: true },
  { value: "SKILLS_FIRST", title: "Skills first", sub: "Dark header, skills before roles", photo: true },
  { value: "GRADUATE", title: "Graduate", sub: "Education and skills first", photo: true },
  { value: "EXECUTIVE", title: "Executive", sub: "Calm and centred, for senior roles", photo: false },
  { value: "COMPACT", title: "Compact", sub: "Dates down the side, fits more", photo: false },
];

const TITLE = Object.fromEntries(OPTIONS.map((option) => [option.value, option.title])) as Record<CvTemplate, string>;

interface Props {
  value: CvTemplate;
  recommended: { template: CvTemplate; reason: string };
  onChange: (value: CvTemplate) => void;
  photo: boolean;
  hasPhoto: boolean;
  onPhotoChange: (value: boolean) => void;
  version: string;
}

const usePreview = (template: CvTemplate, photo: boolean, version: string, enabled = true) =>
  useQuery({
    queryKey: ["cv-preview", template, photo, version],
    enabled,
    staleTime: Infinity,
    gcTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: async () =>
      (await api.get<Blob>(API_ENDPOINTS.candidate.cvPreview(template, photo), { responseType: "blob" })).data,
  });

const DesignCard = function ({
  option,
  selected,
  recommended,
  photo,
  version,
  onSelect,
  onPreview,
}: {
  option: (typeof OPTIONS)[number];
  selected: boolean;
  recommended: boolean;
  photo: boolean;
  version: string;
  onSelect: () => void;
  onPreview: () => void;
}) {
  const preview = usePreview(option.value, option.photo && photo, version);

  return (
    <motion.label
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      transition={SPRING}
      className={cn(
        "has-focus-visible:ring-brand-600/15 group relative flex h-full cursor-pointer flex-col gap-2.5 rounded-2xl border-[1.5px] bg-white p-2.5 transition-colors has-focus-visible:ring-4",
        selected ? "border-transparent" : "border-border hover:border-brand-600/40",
      )}
    >
      {selected && (
        <motion.span
          layoutId="cv-template-active"
          transition={SPRING}
          style={{ borderRadius: 16 }}
          className="bg-brand-50 absolute -inset-[1.5px] shadow-[inset_0_0_0_2px_var(--primary)]"
        />
      )}
      <input
        type="radio"
        name="cv-template"
        value={option.value}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />

      <div className="border-line-2 relative overflow-hidden rounded-[10px] border shadow-xs">
        {preview.isError ? (
          <div className="bg-page text-muted-foreground grid aspect-[1/1.414] place-items-center p-3 text-center text-xs">
            Preview unavailable
          </div>
        ) : (
          <PdfThumb data={preview.data} title={`Your CV in the ${option.title} design`} />
        )}
        {recommended && (
          <span className="bg-primary text-primary-foreground absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold shadow-sm">
            <Sparkles className="size-3" /> Recommended
          </span>
        )}
        <Button
          type="button"
          variant="secondary"
          size="xs"
          disabled={!preview.data}
          className="absolute right-2 bottom-2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          onClick={(event) => {
            event.preventDefault();
            onPreview();
          }}
        >
          <Eye /> Preview
        </Button>
      </div>

      <span className="relative min-w-0 px-0.5 pb-0.5">
        <span className="flex items-center gap-1.5">
          <b className="text-sm">{option.title}</b>
          {!option.photo && (
            <ImageOff className="text-muted-foreground size-3.5" aria-label="No photo in this design" />
          )}
        </span>
        <span className="text-muted-foreground block text-[12px] leading-snug">{option.sub}</span>
      </span>
    </motion.label>
  );
};

const PreviewDialog = function ({
  template,
  photo,
  version,
  onClose,
  onUse,
}: {
  template: CvTemplate;
  photo: boolean;
  version: string;
  onClose: () => void;
  onUse: () => void;
}) {
  const withPhoto = photo && OPTIONS.some((option) => option.value === template && option.photo);
  const preview = usePreview(template, withPhoto, version);

  return (
    <AppDialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      size="document"
      title={`${TITLE[template]} design`}
      description="Your CV as it will be built from your profile right now."
      cancelLabel="Close"
      primaryAction={{ label: "Use this design", onClick: onUse }}
    >
      {preview.data ? (
        <PdfPages
          data={preview.data}
          title={`Your CV in the ${TITLE[template]} design`}
          className="h-[66dvh] rounded-xl"
        />
      ) : (
        <div className="bg-page grid h-[66dvh] place-items-center rounded-xl p-6">
          <CvSheetSkeleton className="h-full w-auto rounded-lg shadow-sm" />
        </div>
      )}
    </AppDialog>
  );
};

export const CvTemplatePicker = function ({
  value,
  recommended,
  onChange,
  photo,
  hasPhoto,
  onPhotoChange,
  version,
}: Props) {
  const [previewing, setPreviewing] = useState<CvTemplate | null>(null);
  const slot = OPTIONS.find((option) => option.value === value)?.photo ?? false;

  return (
    <div>
      <Stagger role="radiogroup" aria-label="CV design" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {OPTIONS.map((option) => (
          <StaggerItem key={option.value} className="h-full">
            <DesignCard
              option={option}
              selected={value === option.value}
              recommended={recommended.template === option.value}
              photo={photo && hasPhoto}
              version={version}
              onSelect={() => onChange(option.value)}
              onPreview={() => setPreviewing(option.value)}
            />
          </StaggerItem>
        ))}
      </Stagger>

      {recommended.reason && (
        <p className="text-ink-2 mt-3 flex gap-2 text-[13px]">
          <Sparkles className="text-primary mt-0.5 size-3.5 shrink-0" />
          {recommended.reason}
        </p>
      )}

      {hasPhoto && (
        <label className="bg-page mt-3 flex items-center justify-between gap-3 rounded-[14px] border p-3">
          <span className="flex min-w-0 items-start gap-2.5">
            <UserRound className="text-primary mt-0.5 size-4 shrink-0" />
            <span>
              <span className="block text-sm font-semibold">Show my photo on the CV</span>
              <span className="text-muted-foreground block text-xs">
                {slot
                  ? "Some employers like a photo; others prefer CVs without one."
                  : `The ${TITLE[value]} design has no photo, so this applies to the others.`}
              </span>
            </span>
          </span>
          <Switch checked={photo} onCheckedChange={onPhotoChange} />
        </label>
      )}

      {previewing && (
        <PreviewDialog
          template={previewing}
          photo={photo && hasPhoto}
          version={version}
          onClose={() => setPreviewing(null)}
          onUse={() => {
            onChange(previewing);
            setPreviewing(null);
          }}
        />
      )}
    </div>
  );
};
