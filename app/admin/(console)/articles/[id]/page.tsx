"use client";

import { useParams } from "next/navigation";
import { ArticleEditor } from "@/components/admin/articles/article-editor";

export default function ArticleRoute() {
  const { id } = useParams<{ id: string }>();

  return <ArticleEditor key={id} id={id} />;
}
