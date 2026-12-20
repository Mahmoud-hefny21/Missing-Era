"use client";
import { useRef, useState, type FormEvent } from "react";
import {
  readFormResult,
  validationFields,
  type FieldErrors,
} from "@/lib/shared/form-result";

const checkFields = "Please check the highlighted fields.";
type Feedback = { error: string; fields: FieldErrors };
const empty: Feedback = { error: "", fields: {} };

export function useContactSubmission(zone: string) {
  const id = useRef("");
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [feedback, setFeedback] = useState(empty);

  function clearField(name: string) {
    setFeedback((previous) => {
      if (!Object.hasOwn(previous.fields, name)) return previous;
      const fields = { ...previous.fields };
      delete fields[name];
      return Object.keys(fields).length ? { ...previous, fields } : empty;
    });
  }
  function reset() {
    id.current = "";
    setSuccess(false);
    setFeedback(empty);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    function report(fields: FieldErrors, error = checkFields) {
      setFeedback({ fields, error });
      const key = Object.keys(fields)[0];
      const field = key && form.elements.namedItem(key);
      if (field instanceof HTMLElement) field.focus();
    }
    pending.current = true;
    setBusy(true);
    try {
      const data = {
        ...Object.fromEntries(new FormData(form)),
        requestId: (id.current ||= crypto.randomUUID()),
      };
      const { contactSchema } = await import("../schemas/contact.schema");
      const parsed = contactSchema.safeParse(data);
      if (!parsed.success) return report(validationFields(parsed.error));
      const { date, time } = parsed.data;
      if (date) {
        const { futureMeeting } = await import("@/lib/shared/meeting");
        if (!futureMeeting(date, time, zone))
          return report({
            date: "Please choose a future meeting date and time.",
          });
      }
      setFeedback(empty);
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(30000),
      });
      const result = await readFormResult(response, "contact");
      if (result.ok) setSuccess(true);
      else report(result.fields, result.error);
    } catch {
      setFeedback({
        error: "Submission could not be confirmed. Please retry.",
        fields: {},
      });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return { ...feedback, busy, success, submit, clearField, reset };
}
