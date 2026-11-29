"use client";

import { useParams } from "next/navigation";
import { UnlockedCv } from "@/components/unlocked/unlocked-cv";

export default function UnlockedCvRoute() {
  const { ref } = useParams<{ ref: string }>();

  return <UnlockedCv key={ref} publicRef={ref} />;
}
