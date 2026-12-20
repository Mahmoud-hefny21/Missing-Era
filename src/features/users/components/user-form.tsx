"use client";
import { useState } from "react";
import Link from "next/link";
import { staffRoles } from "../roles";
import { founders, founderFor } from "../founders";
import { Field } from "@/components/ui/field";
import { Editor } from "@/components/ui/editor";
import type { User } from "@prisma/client";
export function UserForm({
  row,
}: {
  row?: Pick<User, "id" | "name" | "username" | "role" | "isActive">;
}) {
  const [preset, setPreset] = useState("");
  const founder = founderFor(row?.username ?? preset);
  return (
    <>
      {!row && (
        <Field
          name="preset"
          label="Account template"
          options={Object.fromEntries([
            ["", "Custom account"],
            ...founders.slice(1).map((f) => [f.username, f.name]),
          ])}
          onChange={setPreset}
        />
      )}
      <Editor key={preset} area="users" id={row?.id} remove>
        {founder ? (
          <div className="sm:col-span-2 break-all">
            {founder.name} · {founder.username} · SUPER_ADMIN — FULL ACCESS
            <input type="hidden" name="username" value={founder.username} />
            <input type="hidden" name="name" value={founder.name} />
            <input type="hidden" name="role" value="SUPER_ADMIN" />
          </div>
        ) : (
          <>
            <Field name="name" label="Name" value={row?.name} required />
            <Field
              name="username"
              label="Username"
              value={row?.username}
              required
            />
            <Field
              name="role"
              label="Role"
              value={row?.role}
              required
              options={staffRoles}
            />
          </>
        )}
        <Field
          name="isActive"
          label="Active account"
          type="checkbox"
          value={row?.isActive ?? true}
        />
        <Field
          name="password"
          label={
            row
              ? "Reset password (leave blank to keep)"
              : "New password (14+ characters)"
          }
          required={!row}
          autoComplete="new-password"
          type="password"
        />
        <Field
          name="verify"
          label="Your current password"
          autoComplete="current-password"
          type="password"
          required
        />
        {row && (
          <Link
            className="text-brand"
            prefetch={false}
            href={"/admin/activity?account=" + row.id}
          >
            View activity
          </Link>
        )}
      </Editor>
    </>
  );
}
