import { protect } from "@/features/auth/server/mutation";
import { mutate } from "@/features/users/server/user.actions";
export const POST = protect("users", mutate);
