import { protect } from "@/features/auth/server/mutation";
import { mutate } from "@/features/inquiries/server/inquiry.actions";
export const POST = protect("inquiries", mutate);
