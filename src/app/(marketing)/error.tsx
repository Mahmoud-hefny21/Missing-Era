"use client";
import { Problem } from "@/components/feedback/problem";
export default function Retry({ reset }: { reset: () => void }) {
  return <Problem code={503} reset={reset} />;
}
