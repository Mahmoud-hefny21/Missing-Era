import { z } from "zod";
export const statuses = [
  "New",
  "Reviewing",
  "Contacted",
  "Meeting Requested",
  "Meeting Confirmed",
  "Proposal Sent",
  "Won",
  "Lost",
  "Archived",
] as const;
export const inquirySchema = z.object({
  status: z.enum(statuses),
  confirmedMeetingAt: z.string().max(16),
  adminNotes: z.string().trim().max(5000),
  operation: z.enum(["save", "meeting", "receipt", "notification"]),
});
