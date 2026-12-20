import { protect } from "@/features/auth/server/mutation";
import { mutate } from "@/features/projects/server/project.actions";
export const POST = protect("projects", mutate);
