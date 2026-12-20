import { list } from "@/features/users/server/user.queries-admin";
import { Collection } from "@/components/ui/collection";
import { UserForm } from "@/features/users/components/user-form";
import { type Filters, initial, pageOf } from "@/lib/shared/page";

async function load(input: Filters) {
  "use server";
  const rows = await list(input);
  return pageOf(rows, (r) => ({
    id: r.id,
    title: r.name,
    detail: [
      r.username,
      r.role === "SUPER_ADMIN" ? "SUPER_ADMIN \u2014 FULL ACCESS" : r.role,
      r.enrolled ? "MFA enrolled" : "MFA pending",
      "Created " + r.createdAt.toISOString().slice(0, 10),
      "Last login " +
        (r.lastLoginAt?.toISOString().slice(0, 16).replace("T", " ") ??
          "never") +
        (r.lastLoginAt ? " UTC" : ""),
    ].join(" | "),
    status: r.isActive ? "Active" : "Disabled",
    body: <UserForm row={r} />,
  }));
}
export default async function Page() {
  return (
    <Collection
      label="user"
      create={<UserForm />}
      statuses={["Active", "Disabled"]}
      first={await load(initial)}
      load={load}
    />
  );
}
