import "dotenv/config";
import { Resend } from "resend";
import { z } from "zod";
import { randomUUID } from "node:crypto";
const config = z
  .object({
    RESEND_API_KEY: z.string().min(10),
    EMAIL_FROM: z
      .string()
      .min(3)
      .max(254)
      .regex(/^[^\r\n]+$/),
    CONTACT_NOTIFICATION_EMAIL: z.email(),
    DELIVERY_TEST_RECIPIENT: z.email(),
  })
  .safeParse(process.env);
if (!config.success) {
  console.error(
    "BLOCKED. Missing or invalid mail settings:",
    [...new Set(config.error.issues.map((i) => i.path[0]))].join(", "),
  );
  process.exitCode = 1;
} else if (process.argv.includes("--send")) {
  const { RESEND_API_KEY, EMAIL_FROM, DELIVERY_TEST_RECIPIENT } = config.data;
  try {
    const mail = new Resend(RESEND_API_KEY);
    const ref = randomUUID();
    const result = await mail.emails.send(
      {
        from: EMAIL_FROM,
        to: DELIVERY_TEST_RECIPIENT,
        subject: "MISSING ERA delivery verification",
        text: "Authorized delivery check. Reference " + ref,
      },
      { idempotencyKey: "readiness-" + ref },
    );
    if (result.error || !result.data?.id) throw Error();
    console.log(
      "Provider accepted the check. Confirm delivery in the provider dashboard and monitored inbox.",
    );
  } catch {
    console.error(
      "Delivery check could not be confirmed. Check provider events before retrying.",
    );
    process.exitCode = 1;
  }
} else console.log("Required settings present. No mail sent.");
