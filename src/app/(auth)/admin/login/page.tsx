import { Login } from "@/features/auth/components/login";
import { Logo } from "@/components/layout/logo";
import { panel, kicker } from "@/components/ui/styles";
import { Toggle } from "@/components/providers/theme";
import { current } from "@/features/auth/server/require-user";
import { redirect } from "next/navigation";
export default async function Page() {
  // Already signed in: skip the form instead of making it look like a sign-out.
  if (await current()) redirect("/admin");
  return (
    <main
      id="main"
      className="min-h-screen grid place-items-center p-5 bg-radial from-signal/15 to-transparent"
    >
      <div className={panel + " w-full max-w-md"}>
        <div className="flex justify-between">
          <Logo />
          <Toggle />
        </div>
        <div className={kicker + " mt-10"}>Secure admin access</div>
        <h1 className="text-3xl mb-7 mt-2">Welcome back</h1>
        <Login />
      </div>
    </main>
  );
}
