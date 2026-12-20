import { expect, it } from "vitest";
import { readFormResult } from "@/lib/shared/form-result";
import { futureMeeting } from "@/lib/shared/meeting";
it("checks each form's actual success contract", async () => {
  expect(
    await readFormResult(Response.json({ ok: true }), "contact"),
  ).toMatchObject({ ok: true });
  expect(
    await readFormResult(Response.json({ message: "Saved" }), "admin"),
  ).toEqual({ ok: true, message: "Saved" });
  await expect(
    readFormResult(Response.json({ ok: true }), "admin"),
  ).rejects.toThrow();
  await expect(
    readFormResult(Response.json({ message: "Saved" }), "contact"),
  ).rejects.toThrow();
});
it("preserves field errors and rejects invalid field payloads", async () => {
  const failure = { error: "Check input", fields: { date: "Choose a date" } };
  expect(
    await readFormResult(Response.json(failure, { status: 422 }), "contact"),
  ).toEqual({ ok: false, ...failure });
  await expect(
    readFormResult(
      Response.json(
        { error: "Check input", fields: { date: 10 } },
        { status: 422 },
      ),
      "admin",
    ),
  ).rejects.toThrow();
});
it("uses the requested zone for meeting deadlines and rejects ambiguous times", () => {
  const now = Date.parse("2027-01-01T09:00:00Z");
  expect(futureMeeting("2027-01-01", "10:00", "Africa/Cairo", now)).toBeNull();
  expect(
    futureMeeting(
      "2027-01-01",
      "10:00",
      "America/New_York",
      now,
    )?.toISOString(),
  ).toBe("2027-01-01T15:00:00.000Z");
  expect(
    futureMeeting("2027-11-07", "01:30", "America/New_York", now),
  ).toBeNull();
  expect(
    futureMeeting("2027-03-14", "02:30", "America/New_York", now),
  ).toBeNull();
});
