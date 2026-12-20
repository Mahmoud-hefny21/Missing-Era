import type { Role } from "@prisma/client";
export const modules = {
  overview: "Overview",
  inquiries: "Inquiries",
  projects: "Projects",
  services: "Services",
  founders: "Founders",
  content: "Content",
  settings: "Settings",
  users: "Users & Roles",
  activity: "Activity",
};
export type Area = keyof typeof modules;
export function isArea(value: string | null): value is Area {
  return value !== null && Object.hasOwn(modules, value);
}
export function allows(role: Role, key: Area) {
  if (!isArea(key)) return false;
  return (
    role === "SUPER_ADMIN" ||
    (role === "CONTENT_MANAGER" &&
      ["overview", "projects", "services", "founders", "content"].includes(
        key,
      )) ||
    (role === "SALES_MANAGER" && ["overview", "inquiries"].includes(key))
  );
}
