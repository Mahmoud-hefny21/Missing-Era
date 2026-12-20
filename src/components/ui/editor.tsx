"use client";
import type { MutationArea } from "@/features/auth/server/fields";
import { readFormResult, type FieldErrors } from "@/lib/shared/form-result";
import { useRouter } from "next/navigation";
import { useContext, useRef, useState } from "react";
import { RefreshList } from "./refresh-list";
import { Errors } from "./field";
import { primary, secondary } from "./styles";
export function Editor({
  area,
  id,
  remove,
  children,
}: {
  area: MutationArea;
  id?: string;
  remove?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const refresh = useContext(RefreshList);
  const sending = useRef(false);
  const [fields, setFields] = useState<FieldErrors>({}),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <Errors.Provider value={fields}>
      <form
        className="grid gap-5 sm:grid-cols-2 py-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (sending.current) return;
          const form = e.currentTarget;
          const data = new FormData(
            form,
            (e.nativeEvent as SubmitEvent).submitter,
          );
          if (id) data.set("id", id);
          if (area === "users") {
            const op = String(data.get("operation"));
            const action =
              op === "delete"
                ? "Delete this account"
                : op === "resetMfa"
                  ? "Reset MFA and invalidate recovery codes"
                  : op === "revoke"
                    ? "Revoke all sessions"
                    : id
                      ? "Save account changes and revoke sessions"
                      : "Create account";
            if (!confirm(action + " for " + data.get("username") + "?")) return;
            data.set("confirmation", id ?? "create");
          } else if (data.get("operation") === "delete" && id) {
            if (
              !confirm(
                area === "content"
                  ? "Remove custom copy and restore the original website text?"
                  : area === "inquiries"
                    ? "Remove this inquiry from the dashboard and retain its history?"
                    : "Permanently delete this record and its image?",
              )
            )
              return;
            data.set("confirmation", id);
          }
          setFields({});
          setMessage("");
          setError("");
          sending.current = true;
          setBusy(true);
          try {
            const response = await fetch("/api/admin/" + area, {
              method: "POST",
              body: data,
              signal: AbortSignal.timeout(50000),
            });
            const result = await readFormResult(response, "admin");
            if (!result.ok) {
              setError(result.error);
              setFields(result.fields);
              return;
            }
            setMessage(result.message);
            if (!id && !["content", "settings"].includes(area)) form.reset();
            for (const field of form.querySelectorAll<HTMLInputElement>(
              "input[data-password],input[type=file]",
            )) {
              field.value = "";
              if (field.type === "file")
                field.dispatchEvent(new Event("change", { bubbles: true }));
            }
            if (refresh) refresh();
            else router.refresh();
          } catch {
            setError("Could not confirm changes. Refresh before retrying.");
          } finally {
            sending.current = false;
            setBusy(false);
          }
        }}
      >
        {busy && (
          <progress aria-label="Saving" className="w-full sm:col-span-2" />
        )}
        <fieldset disabled={busy} className="contents">
          {children}
          <div className="sm:col-span-2 flex flex-wrap gap-3">
            <button className={primary} name="operation" value="save">
              {busy ? "Saving…" : "Save changes"}
            </button>
            {area === "users" && id && (
              <>
                <button name="operation" value="revoke" className={secondary}>
                  Revoke sessions
                </button>
                <button name="operation" value="resetMfa" className={secondary}>
                  Reset MFA
                </button>
              </>
            )}
            {remove && id && (
              <button
                formNoValidate
                name="operation"
                value="delete"
                className={secondary + " text-danger"}
              >
                {area === "content" ? "Remove custom copy" : "Delete"}
              </button>
            )}
          </div>
        </fieldset>
        {error && (
          <div role="alert" className="text-danger sm:col-span-2">
            {error}
          </div>
        )}
        {message && (
          <div role="status" className="sm:col-span-2">
            {message}
          </div>
        )}
      </form>
    </Errors.Provider>
  );
}
