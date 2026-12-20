import { protect } from "@/features/auth/server/mutation";
import { mutate } from "@/features/founders/server/founder.actions";
export const POST = protect("founders", mutate);
