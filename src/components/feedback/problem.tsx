import { primary, secondary } from "../ui/styles";
import { Logo } from "../layout/logo";
import Link from "next/link";
const messages = {
  401: [
    "Please sign in to continue.",
    "This area is available to authorized team members.",
    // No admin links here: this page ships with every public page.
    "",
    "/",
  ],
  403: [
    "You don’t have access to this page.",
    "Your account does not have permission to view this area.",
    "",
    "/",
  ],
  404: [
    "This page doesn’t exist.",
    "The page may have moved, or the link may be incorrect.",
    "Explore Projects",
    "/projects",
  ],
  500: [
    "Something went wrong.",
    "We couldn’t complete that request. Please try again.",
    "Try again",
    "/",
  ],
  503: [
    "We’re temporarily unavailable.",
    "A service is taking longer than expected. Please try again shortly.",
    "Contact us",
    "/contact",
  ],
  Offline: [
    "You’re offline.",
    "Check your connection and try again. Pages you opened recently are still available.",
    "Try again",
    "/",
  ],
};
export function Problem({
  code,
  reset,
}: {
  code: keyof typeof messages;
  reset?: () => void;
}) {
  const [title, text, label, path] = messages[code];
  return (
    <main
      id="main"
      className="min-h-[80vh] grid place-items-center text-center p-6"
    >
      <div className="flex flex-col items-center gap-5">
        <Logo />
        <span className="text-brand">{code}</span>
        <h1 className="text-4xl">{title}</h1>
        <p>{text}</p>
        <div className="flex gap-3 flex-wrap justify-center">
          {reset && (
            <button className={primary} onClick={reset}>
              Try again
            </button>
          )}
          {path !== "/" && (
            <Link prefetch={false} className={secondary} href={path}>
              {label}
            </Link>
          )}
          <Link prefetch={false} className={secondary} href="/">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
