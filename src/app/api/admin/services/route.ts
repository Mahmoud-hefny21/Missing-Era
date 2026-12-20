import { protect } from "@/features/auth/server/mutation";
import { mutate } from "@/features/services/server/service.actions";
export const POST = protect("services", mutate);
