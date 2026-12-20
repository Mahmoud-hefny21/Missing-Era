import { Activity } from "@/features/dashboard/components/activity";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; account?: string }>;
}) {
  return (
    <Activity
      account={
        typeof (await searchParams).account === "string"
          ? (await searchParams).account
          : undefined
      }
      page={Math.max(
        1,
        Math.min(100000, parseInt((await searchParams).page || "1") || 1),
      )}
    />
  );
}
