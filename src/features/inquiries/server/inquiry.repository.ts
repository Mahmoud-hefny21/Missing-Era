import "server-only";
import { db } from "@/lib/server/db/prisma";
import type { Prisma } from "@prisma/client";
export function recordInquiry(data: Prisma.InquiryCreateInput) {
  return db.$transaction(async (tx) => {
    const row = await tx.inquiry.create({ data });
    await tx.activityLog.create({
      data: { entityType: "inquiries", entityId: row.id, action: "Received" },
    });
    return row;
  });
}
