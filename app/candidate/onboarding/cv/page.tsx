"use client";

import { CheckCircle2, Eye, Info, LayoutTemplate, Upload, Wand2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { CvAssistPanel } from "@/components/onboarding/cv-assist-panel";
import { CvTemplatePicker } from "@/components/onboarding/cv-template-picker";
import { StepActions, StepHeader } from "@/components/onboarding/step-parts";
import { Swap } from "@/components/motion/motion-primitives";
import { AppDropzone } from "@/components/shared/app-dropzone";
import { CvDialog } from "@/components/shared/cv-dialog";
import { AppTabs } from "@/components/shared/app-tabs";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { useCandidateProfile, useOnboardingOptions } from "@/hooks/use-candidate-profile";
import { useSubmitData } from "@/hooks/use-submit-data";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { returnPath } from "@/hooks/use-save-onboarding-step";
import { formatBytes, nextPath, ONBOARDING_STEPS } from "@/lib/onboarding";
import { showToast } from "@/lib/show-toast";
import type { CvTemplate } from "@/types/candidate";

type Mode = "upload" | "build";

const TIPS = [
  { ok: true, text: "Job titles and dates match your work experience step" },
  { ok: true, text: "Text is selectable, not a photo or scan of a page" },
  { ok: true, text: "Your phone and email on the CV are current" },
  { ok: false, text: "Replacing your CV later sends your profile back for review" },
];

// Previews are keyed on the profile's content, so they redraw after an edit and not after every refetch.
const profileVersion = (value: unknown) => {
  let hash = 5381;
  for (const char of JSON.stringify(value)) hash = ((hash << 5) + hash + char.charCodeAt(0)) | 0;
  return (hash >>> 0).toString(36);
};

const FILE_LABEL: Record<string, string> = { "application/pdf": "PDF", "application/msword": "DOC" };

export default function CvStepPage() {
  const router = useRouter();
  const { data } = useCandidateProfile();
  const options = useOnboardingOptions();
  const cv = data?.profile.cv ?? null;
  const [chosen, setChosen] = useState<Mode | null>(null);
  const [viewing, setViewing] = useState(false);
  const mode: Mode = chosen ?? (cv?.source === "BUILT" ? "build" : "upload");
  const [aiPick, setAiPick] = useState<{ template: CvTemplate; reason: string } | null>(null);
  const [picked, setPicked] = useState<CvTemplate | null>(null);
  const recommended = aiPick ?? data?.profile.cv_recommendation ?? { template: "PROFESSIONAL" as const, reason: "" };
  const template = picked ?? cv?.template ?? recommended.template;
  const [photoChoice, setPhotoChoice] = useState<boolean | null>(null);
  const photo = photoChoice ?? data?.profile.cv_photo ?? true;
  const version = useMemo(() => (data ? profileVersion({ ...data.profile, cv: null }) : ""), [data]);

  const upload = useSubmitData<FormData>({ url: API_ENDPOINTS.candidate.cv, onSuccessMessage: "CV uploaded" });
  const build = useSubmitData<{ template: CvTemplate; photo: boolean }>({
    url: API_ENDPOINTS.candidate.buildCv,
    onSuccessMessage: "Your CV is ready",
  });

  const standards = options?.standards.cv;
  const next = () => router.push(returnPath(nextPath("CV")));

  return (
    <>
      <StepHeader
        step="CV"
        title="Add your CV"
        lead="Companies see your CV after they unlock your profile. Upload your own, or let us build a clean one from what you've told us."
      />

      <AppTabs<Mode>
        fill
        className="mb-6"
        value={mode}
        onValueChange={setChosen}
        tabs={[
          {
            value: "upload",
            label: (
              <>
                <Upload className="size-4" /> Upload my CV
              </>
            ),
          },
          {
            value: "build",
            label: (
              <>
                <Wand2 className="size-4" /> Build one for me
              </>
            ),
          },
        ]}
        listClassName="h-11! [&_button]:h-9.5 [&_button]:text-[13.5px]"
      />

      <Swap swapKey={mode}>
        {mode === "upload" ? (
          <AppDropzone
            accept={standards?.mimeTypes ?? ["application/pdf"]}
            maxBytes={standards?.maxBytes ?? 5 * 1024 * 1024}
            title={
              <>
                Drop your CV here, or <span className="text-primary">browse</span>
              </>
            }
            hint={`PDF, DOC or DOCX · Max 5 MB · Up to ${standards?.maxPages ?? 6} pages`}
            isUploading={upload.isPending}
            onReject={(message) => showToast("error", message)}
            onFile={(file) => {
              const form = new FormData();
              form.append("file", file);
              upload.mutate(form);
            }}
          />
        ) : (
          <div className="grid gap-4">
            {data && <CvAssistPanel status={data.profile.status} onTemplate={setAiPick} />}
            <div className="rounded-[18px] border bg-white p-4 shadow-xs sm:p-5">
              <div className="mb-3.5 flex items-start gap-3">
                <span className="bg-brand-50 text-primary grid size-10 shrink-0 place-items-center rounded-[12px]">
                  <LayoutTemplate className="size-5" />
                </span>
                <div>
                  <p className="font-bold">Choose a design</p>
                  <p className="text-ink-2 mt-0.5 text-sm">
                    We lay out your name, contact details, experience, education, certifications, skills and languages
                    on the design you pick. It&apos;s rebuilt when you submit, so later edits are always included.
                  </p>
                </div>
              </div>
              <CvTemplatePicker
                value={template}
                recommended={recommended}
                onChange={setPicked}
                photo={photo}
                hasPhoto={Boolean(data?.profile.personal.photo_url)}
                onPhotoChange={setPhotoChoice}
                version={version}
              />
              <Button
                type="button"
                size="lg"
                className="mt-4"
                isLoading={build.isPending}
                onClick={() => build.mutate({ template, photo })}
              >
                <Wand2 /> {cv?.source === "BUILT" ? "Rebuild my CV" : "Build my CV"}
              </Button>
            </div>
          </div>
        )}
      </Swap>

      <AnimatePresence>
        {cv && (
          <motion.div
            key={cv.updated_at}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={SPRING}
            className="mt-4 flex flex-wrap items-center gap-3.5 rounded-[14px] border p-3.5 shadow-xs"
          >
            <span className="bg-danger-50 text-destructive relative grid h-12 w-10.5 shrink-0 place-items-center rounded-lg text-[10.5px] font-extrabold">
              {FILE_LABEL[cv.mime_type] ?? (cv.mime_type.includes("word") ? "DOCX" : "FILE")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b className="text-sm break-words">{cv.file_name}</b>
                <span className="bg-success-50 text-success inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold">
                  <CheckCircle2 className="size-3.5" /> {cv.source === "BUILT" ? "Built" : "Uploaded"}
                </span>
              </div>
              <p className="text-muted-foreground text-xs">
                {[cv.pages && `${cv.pages} page${cv.pages === 1 ? "" : "s"}`, formatBytes(cv.size_bytes)]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setViewing(true)}>
              <Eye /> View
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {cv && (
        <CvDialog
          isOpen={viewing}
          onOpenChange={setViewing}
          title="Your CV"
          fileUrl={API_ENDPOINTS.candidate.cvFile}
          htmlUrl={API_ENDPOINTS.candidate.cvHtml}
          cv={cv}
        />
      )}

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {TIPS.map((tip) => (
          <p key={tip.text} className="bg-page text-ink-2 flex gap-2.5 rounded-xl p-3 text-[13px]">
            {tip.ok ? (
              <CheckCircle2 className="text-primary mt-px size-4 shrink-0" />
            ) : (
              <Info className="text-warn mt-px size-4 shrink-0" />
            )}
            {tip.text}
          </p>
        ))}
      </div>

      <Notice className="mt-4" tone="brand">
        We check the file type, size, page count and that the text can be read before it reaches our reviewers.
      </Notice>

      <StepActions backHref={ONBOARDING_STEPS[5].path} label="Continue to privacy" disabled={!cv} onClick={next} />
    </>
  );
}
