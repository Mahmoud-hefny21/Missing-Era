import type { ZodError } from "zod";

export type FieldErrors = Record<string, string>;
export type FormResult =
  | { ok: true; message: string }
  | { ok: false; error: string; fields: FieldErrors };

export function validationFields(error: ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !Object.hasOwn(fields, key))
      fields[key] = issue.message;
  }
  return fields;
}

function isFieldMap(value: unknown): value is FieldErrors {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.values(value).every((message) => typeof message === "string")
  );
}

export async function readFormResult(
  response: Response,
  kind: "contact" | "admin",
): Promise<FormResult> {
  const body: unknown = await response.json();
  if (body && typeof body === "object") {
    if (
      !response.ok &&
      "error" in body &&
      typeof body.error === "string" &&
      body.error
    ) {
      const fields = "fields" in body ? body.fields : {};
      if (isFieldMap(fields)) return { ok: false, error: body.error, fields };
    }
    if (response.ok) {
      if (
        kind === "admin" &&
        "message" in body &&
        typeof body.message === "string"
      )
        return { ok: true, message: body.message };
      if (kind === "contact" && "ok" in body && body.ok === true)
        return { ok: true, message: "" };
    }
  }
  throw Error("Unexpected form response");
}
