"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import { primary } from "@/components/ui/styles";
type Mode = "login" | "setup" | "recover";
export function Login() {
  const router = useRouter();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false),
    [mode, setMode] = useState<Mode>("login"),
    [qr, setQr] = useState(""),
    [ready, setReady] = useState(false);
  const setup = mode === "setup",
    recovery = mode === "recover";
  function switchTo(next: Mode) {
    setMode(next);
    setError(false);
    setQr("");
  }
  return (
    <form
      className="grid gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError(false);
        const data = new FormData(e.currentTarget);
        try {
          if (setup) {
            const res = await fetch("/api/enrollment", {
              method: "POST",
              body: data,
              cache: "no-store",
            });
            if (!res.ok) throw Error();
            if (!qr) {
              setQr((await res.json()).qr);
              return;
            }
            const link = document.createElement("a");
            link.href = URL.createObjectURL(await res.blob());
            link.download = "missing-era-recovery.txt";
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 30000);
            setReady(true);
            switchTo("login");
            return;
          }
          const result = await signIn("credentials", {
            ...Object.fromEntries(data),
            redirect: false,
            redirectTo: "/admin",
          });
          if (result?.ok && !result.error) {
            router.replace("/admin");
            router.refresh();
            return;
          }
          setError(true);
        } catch {
          setError(true);
        } finally {
          setBusy(false);
        }
      }}
    >
      {ready && !setup && (
        <p role="status">
          Authenticator connected. Store the downloaded recovery file offline.
          Sign in with the next code.
        </p>
      )}
      {qr ? (
        <>
          <p>
            Scan with Google Authenticator within 10 minutes. Confirmation
            downloads ten single-use recovery codes. Save them privately.
          </p>
          <Image
            unoptimized
            className="mx-auto"
            src={qr}
            width={260}
            height={260}
            alt="Google Authenticator setup QR"
          />
        </>
      ) : (
        <>
          <Field
            label="Username"
            name="username"
            autoComplete="username"
            required
          />
          <Field
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </>
      )}
      {(!setup || qr) && (
        <label className="grid gap-2 text-sm">
          {recovery ? "Recovery code" : "Authenticator code"}
          <input
            key={mode}
            required
            name="code"
            autoComplete="one-time-code"
            inputMode={recovery ? "text" : "numeric"}
            pattern={recovery ? "[a-fA-F0-9]{32}" : "[0-9]{6}"}
            maxLength={recovery ? 32 : 6}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-danger">
          Verification failed. Check your credentials or try again later.
        </p>
      )}
      <button disabled={busy} className={primary}>
        {busy
          ? "Verifying…"
          : setup
            ? qr
              ? "Confirm and download recovery codes"
              : "Generate QR code"
            : "Sign in"}
      </button>
      {mode === "login" ? (
        <>
          <button
            disabled={busy}
            type="button"
            onClick={() => switchTo("setup")}
          >
            Set up Google Authenticator
          </button>
          <button
            disabled={busy}
            type="button"
            onClick={() => switchTo("recover")}
          >
            Use a recovery code
          </button>
        </>
      ) : (
        <button disabled={busy} type="button" onClick={() => switchTo("login")}>
          Back to sign in
        </button>
      )}
    </form>
  );
}
