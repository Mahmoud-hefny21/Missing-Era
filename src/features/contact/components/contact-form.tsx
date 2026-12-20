"use client";
import { useContactSubmission } from "./use-contact-submission";
import { useState } from "react";
import { Field, Errors } from "@/components/ui/field";
import { panel, primary, secondary } from "@/components/ui/styles";
import { budgets, timelines, methods } from "../options";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Send,
  UserRound,
  Briefcase,
} from "lucide-react";

export function ContactForm({
  options,
  service,
  zone,
  today,
}: {
  options: Record<string, string>;
  service?: string;
  zone: string;
  today: string;
}) {
  const { busy, success, fields, error, submit, reset, clearField } =
    useContactSubmission(zone);
  const [method, setMethod] = useState<string>("Email");
  const [descLen, setDescLen] = useState(0);
  const [notesLen, setNotesLen] = useState(0);

  const phoneRequired = method !== "Email";

  if (success) {
    return (
      <div
        role="status"
        className={
          panel +
          " flex flex-col items-start gap-4 border-ok/35 bg-linear-to-br from-ok/8 via-panel to-panel p-6 sm:p-8"
        }
      >
        <div className="grid size-12 place-content-center rounded-2xl border border-ok/30 bg-ok/15 text-ok">
          <CheckCircle2 size={24} aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl text-ok">Thank you!</h2>
          <p className="mt-2 max-w-lg text-sm sm:text-[15px]">
            Your request has been received. Our team will review your project
            details and contact you directly to confirm the next step.
          </p>
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            className={primary}
            onClick={() => {
              reset();
              setMethod("Email");
              setDescLen(0);
              setNotesLen(0);
            }}
          >
            Send Another Inquiry
          </button>
          <Link prefetch={false} href="/" className={secondary}>
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Errors.Provider value={fields}>
      <form
        noValidate
        className={panel + " space-y-7 border-brand/20 sm:p-8"}
        onSubmit={submit}
      >
        <input hidden name="website" autoComplete="off" />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl">Project Inquiry</h2>
            <p className="mt-0.5 text-xs sm:text-sm">
              Fields marked with <span className="text-danger">*</span> are
              required.
            </p>
          </div>
        </div>

        {/* Section 1: Contact Information */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[.14em] uppercase text-brand">
            <UserRound size={15} aria-hidden="true" />
            <span>1. Your Details</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              name="fullName"
              label="Full name"
              placeholder="e.g. Mahmoud Mohamed"
              autoComplete="name"
              maxLength={150}
              required
              onChange={() => clearField("fullName")}
            />
            <Field
              name="email"
              label="Email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              maxLength={254}
              required
              onChange={() => clearField("email")}
            />
            <Field
              name="company"
              label="Company"
              placeholder="Company or team name (optional)"
              autoComplete="organization"
              maxLength={150}
              onChange={() => clearField("company")}
            />
            <Field
              name="phone"
              label="Phone / WhatsApp"
              type="tel"
              placeholder="+20 10 0000 0000"
              autoComplete="tel"
              maxLength={24}
              required={phoneRequired}
              hint={
                phoneRequired
                  ? `Required for ${method} follow-up.`
                  : "Optional unless you prefer Phone or WhatsApp."
              }
              onChange={() => clearField("phone")}
            />
          </div>
        </div>

        {/* Section 2: Project Scope */}
        <div className="space-y-4 border-t pt-6">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[.14em] uppercase text-brand">
            <Briefcase size={15} aria-hidden="true" />
            <span>2. Project Scope</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              name="service"
              label="Service of interest"
              required
              value={service}
              options={{ "": "Select a service", ...options }}
              wide
              onChange={() => clearField("service")}
            />
            <Field
              name="projectDescription"
              label="Project description"
              type="textarea"
              placeholder="Describe your goals, key features, or the problem you want to solve..."
              maxLength={4000}
              required
              wide
              onChange={(v) => {
                setDescLen(v.trim().length);
                clearField("projectDescription");
              }}
              hint={
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Minimum 10 characters. Please leave out sensitive
                    credentials.
                  </span>
                  <span
                    className={
                      descLen >= 10 ? "font-semibold text-ok" : "text-muted"
                    }
                  >
                    {descLen} / 4,000
                  </span>
                </span>
              }
            />
            <Field
              name="budgetRange"
              label="Budget range (USD)"
              options={budgets}
              onChange={() => clearField("budgetRange")}
            />
            <Field
              name="timeline"
              label="Expected timeline"
              options={timelines}
              onChange={() => clearField("timeline")}
            />
          </div>
        </div>

        {/* Section 3: Meeting & Preferences */}
        <div className="space-y-4 border-t pt-6">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[.14em] uppercase text-brand">
            <CalendarClock size={15} aria-hidden="true" />
            <span>3. Preferences & Optional Meeting</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              name="preferredContactMethod"
              label="Preferred contact method"
              options={methods}
              wide
              onChange={(v) => {
                setMethod(v);
                clearField("preferredContactMethod");
                clearField("phone");
              }}
            />
            <Field
              name="date"
              label="Preferred meeting date"
              type="date"
              min={today}
              onChange={() => clearField("date")}
            />
            <Field
              name="time"
              label={"Preferred time (" + zone + ")"}
              type="time"
              onChange={() => clearField("time")}
            />
            <Field
              name="notes"
              label="Additional notes"
              type="textarea"
              placeholder="Links, existing tech stack, or anything else helpful (optional)"
              maxLength={1500}
              wide
              onChange={(v) => {
                setNotesLen(v.trim().length);
                clearField("notes");
              }}
              hint={
                notesLen > 0 ? (
                  <span className="block text-right">{notesLen} / 1,500</span>
                ) : undefined
              }
            />
          </div>
        </div>

        {/* Consent & Submit */}
        <div className="space-y-4 border-t pt-5">
          <div className="flex flex-col gap-2 rounded-xl border border-line bg-soft/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <Field
              name="consent"
              label="I agree to be contacted about this inquiry"
              required
              type="checkbox"
              onChange={() => clearField("consent")}
            />
            <Link
              prefetch={false}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand hover:underline"
              href="/privacy"
              target="_blank"
            >
              Privacy Policy
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <button disabled={busy} className={primary + " w-full"}>
            <Send size={16} aria-hidden="true" />
            {busy ? "Sending…" : "Send Project Inquiry"}
          </button>
        </div>
      </form>
    </Errors.Provider>
  );
}
