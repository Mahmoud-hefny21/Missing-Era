import { Login } from "@/features/auth/components/login";
import { Logo } from "@/components/layout/logo";
import { panel, kicker } from "@/components/ui/styles";
import { Toggle } from "@/components/providers/theme";
export default function Page() {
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
