import { Problem } from "@/components/feedback/problem";
// The service worker caches this page at install and shows it for unvisited pages while offline.
export const metadata = { title: "Offline", robots: { index: false } };
export default function Page() {
  return <Problem code="Offline" />;
}
