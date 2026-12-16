"use client";

import { Check, ImageUp, Trash2 } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { useId, useState } from "react";
import { ArticleCover } from "@/components/articles/article-cover";
import { ArticleArt } from "@/components/illustrations/article-art";
import { AppDropzone } from "@/components/shared/app-dropzone";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useSubmitData } from "@/hooks/use-submit-data";
import { ART_KEYS, ART_LABEL, AUDIENCE, coverArt } from "@/lib/articles";
import { API_ENDPOINTS } from "@/lib/endpoints";
import { SPRING } from "@/lib/motion";
import { showToast } from "@/lib/show-toast";
import { cn } from "@/lib/utils";
import type { ArticleArtKey, ArticleAudience } from "@/types/article";

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024;

interface Props {
  articleId: string;
  audience: ArticleAudience;
  art: ArticleArtKey | null;
  imageUrl: string | null;
  onArtChange: (art: ArticleArtKey | null) => void;
  disabled?: boolean;
}

export const CoverPicker = function ({ articleId, audience, art, imageUrl, onArtChange, disabled }: Props) {
  const id = useId();
  const [removing, setRemoving] = useState(false);
  const fallback = AUDIENCE[audience].art;
  const chosen = coverArt({ audience, cover_art: art });

  const upload = useSubmitData<FormData>({
    url: API_ENDPOINTS.admin.articleCover(articleId),
    onLoadingMessage: "Uploading the cover…",
    onSuccessMessage: "Cover uploaded",
  });
  const remove = useSubmitData<void>({
    url: API_ENDPOINTS.admin.articleCover(articleId),
    method: "delete",
    onSuccessMessage: "Image removed; the illustration is back",
    onSuccess: () => setRemoving(false),
  });

  return (
    <div className="grid gap-4">
      <ArticleCover
        cover={{ audience, cover_art: art, cover_image_url: imageUrl }}
        sizes="340px"
        className="aspect-[1600/840] w-full rounded-[14px] border"
      />

      {imageUrl ? (
        <div className="grid gap-2">
          <p className="text-muted-foreground text-[12.5px]">
            Your image is the cover. Remove it to use an illustration again.
          </p>
          {!disabled && (
            <Button variant="destructive" size="sm" className="w-fit" onClick={() => setRemoving(true)}>
              <Trash2 /> Remove image
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-2">
          <p className="text-[12.5px] font-semibold">Illustration</p>
          <LayoutGroup id={id}>
            <div role="radiogroup" aria-label="Cover illustration" className="grid grid-cols-3 gap-2">
              {ART_KEYS.map((key) => {
                const active = chosen === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={ART_LABEL[key]}
                    title={ART_LABEL[key]}
                    disabled={disabled}
                    onClick={() => onArtChange(key === fallback ? null : key)}
                    className={cn(
                      "focus-visible:ring-ring/50 bg-brand-50 relative grid aspect-[290/140] place-items-center rounded-[10px] border outline-none focus-visible:ring-[3px] disabled:opacity-60",
                      !active && "hover:border-brand-300",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="cover"
                        transition={SPRING}
                        className="border-primary absolute -inset-px rounded-[10px] border-2"
                      />
                    )}
                    <ArticleArt art={key} className="h-full w-auto" />
                    {active && (
                      <span className="bg-primary absolute top-1 right-1 grid size-4 place-items-center rounded-full text-white">
                        <Check className="size-2.5" />
                      </span>
                    )}
                    {key === fallback && (
                      <span className="text-brand-700 absolute bottom-1 left-1 rounded-full bg-white/90 px-1.5 text-[9.5px] font-bold">
                        Default
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
          <p className="text-muted-foreground text-[11.5px]">
            {ART_LABEL[chosen]}
            {chosen === fallback ? `, the default for ${AUDIENCE[audience].short.toLowerCase()}` : ""}
          </p>
        </div>
      )}

      {!disabled && (
        <AppDropzone
          accept={ACCEPT}
          maxBytes={MAX_BYTES}
          isUploading={upload.isPending}
          title={
            <span className="inline-flex items-center gap-1.5">
              <ImageUp className="size-4" /> {imageUrl ? "Replace the image" : "Or upload an image"}
            </span>
          }
          hint="JPG, PNG or WebP, at least 1000×500. It's cropped to 1600×840, the shape of link previews."
          onReject={(message) => showToast("error", message)}
          onFile={(file) => {
            const form = new FormData();
            form.append("file", file);
            upload.mutate(form);
          }}
          className="py-5"
        />
      )}

      <ConfirmDialog
        isOpen={removing}
        onOpenChange={setRemoving}
        title="Remove the cover image?"
        description="The illustration you picked becomes the cover again, on the site and in link previews."
        confirmLabel="Remove image"
        confirmVariant="destructive"
        icon={Trash2}
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
};
