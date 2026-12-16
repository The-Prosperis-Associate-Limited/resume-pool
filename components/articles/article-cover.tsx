import Image from "next/image";
import { ArticleArt } from "@/components/illustrations/article-art";
import { coverArt } from "@/lib/articles";
import { cn } from "@/lib/utils";
import type { ArticleCover as Cover } from "@/types/article";

interface Props {
  cover: Cover;
  sizes: string;
  className?: string;
  priority?: boolean;
}

export const ArticleCover = function ({ cover, sizes, className, priority }: Props) {
  return (
    <div className={cn("bg-brand-50 relative grid place-items-center overflow-hidden", className)}>
      {cover.cover_image_url ? (
        <Image src={cover.cover_image_url} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <ArticleArt art={coverArt(cover)} className="h-full w-auto" />
      )}
    </div>
  );
};
