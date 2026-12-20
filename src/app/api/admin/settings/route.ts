import { protect } from "@/features/auth/server/mutation";
import { mutate } from "@/features/settings/server/settings.actions";
export const POST = protect("settings", mutate);
