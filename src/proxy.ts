import { NextResponse, type NextRequest } from "next/server";
export function proxy(req: NextRequest) {
  if (req.method === "POST" && req.nextUrl.pathname.startsWith("/admin")) {
    if (req.headers.get("origin") !== process.env.NEXT_PUBLIC_SITE_URL)
      return new NextResponse(null, { status: 403 });
    if (
      !/^\d+$/.test(req.headers.get("content-length") ?? "") ||
      Number(req.headers.get("content-length")) > 50000
    )
      return new NextResponse(null, { status: 413 });
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const policy =
    "default-src 'self'; script-src 'self' 'nonce-" +
    nonce +
    "' 'strict-dynamic' " +
    (dev ? "'unsafe-eval'" : "") +
    "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://res.cloudinary.com; connect-src 'self' https://api.cloudinary.com " +
    (dev ? "ws:" : "") +
    "; worker-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set(
    "x-admin-section",
    req.nextUrl.pathname.split("/")[2] || "overview",
  );
  headers.set("Content-Security-Policy", policy);
  const res = NextResponse.next({ request: { headers } });
  if (
    process.env.QA_SCHEMA &&
    new URL(process.env.DATABASE_URL!).searchParams.get("schema") ===
      process.env.QA_SCHEMA
  )
    res.headers.set("x-qa-run", process.env.QA_SCHEMA);
  res.headers.set("Content-Security-Policy", policy);
  res.headers.set("X-Frame-Options", "DENY");
  // Signed-in pages may carry staff-only links, so the service worker must not keep them offline.
  if (req.cookies.getAll().some((c) => c.name.includes("authjs.session-token")))
    res.headers.set("x-offline", "skip");
  if (
    req.nextUrl.pathname.startsWith("/admin") ||
    req.nextUrl.pathname.startsWith("/api/")
  )
    res.headers.set("Cache-Control", "private, no-store, max-age=0");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (req.nextUrl.protocol === "https:")
    res.headers.set("Strict-Transport-Security", "max-age=31536000");
  if (req.nextUrl.pathname.startsWith("/admin"))
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
