"use client";
import { Problem } from "@/components/feedback/problem";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <Problem code={500} reset={reset} />;
}
