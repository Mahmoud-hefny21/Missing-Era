import type { Area } from "./permissions";
export type MutationArea = Exclude<Area, "overview" | "activity">;
const fields: Record<MutationArea, string> = {
  users: "id name username role password isActive verify confirmation",
  services:
    "id title slug shortDescription description deliverables iconKey isActive sortOrder",
  founders:
    "id name title bio focusAreas linkedinUrl githubUrl isVisible sortOrder image",
  projects:
    "id title slug shortDescription technologies category liveUrl isFeatured isPublished sortOrder image",
  inquiries: "id status confirmedMeetingAt adminNotes",
  content:
    "id eyebrow headline description servicesLabel projectsLabel consultationLabel introduction mission vision footer",
  settings:
    "email phone whatsapp linkedin github instagram timezone seoTitle seoDescription",
};
export function validForm(area: MutationArea, form: FormData) {
  const keys =
    area === "inquiries" && !form.has("id")
      ? "fullName email service projectDescription consent"
      : fields[area];
  if (!keys) return false;
  const allowed = new Set(keys.split(" "));
  const op = form.get("operation") ?? "save";
  if (
    op === "delete" &&
    ["projects", "founders", "services", "inquiries", "content"].includes(area)
  )
    allowed.add("confirmation");
  else if (
    op !== "save" &&
    !(
      area === "users" && ["delete", "resetMfa", "revoke"].includes(String(op))
    ) &&
    !(
      area === "inquiries" &&
      ["notification", "meeting", "receipt"].includes(String(op))
    )
  )
    return false;
  allowed.add("operation");
  for (const [key, value] of form) {
    if (
      !allowed.delete(key) ||
      (key === "image") !== (typeof value !== "string")
    )
      return false;
  }
  return area !== "users" || String(form.get("verify") ?? "").length <= 128;
}
