"use client";
import { ThemeProvider, useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
export function Theme({
  children,
  nonce,
}: {
  children: React.ReactNode;
  nonce?: string;
}) {
  return (
    <ThemeProvider
      disableTransitionOnChange
      attribute="class"
      nonce={nonce}
      defaultTheme="system"
    >
      {children}
    </ThemeProvider>
  );
}
export function Toggle() {
  const { setTheme } = useTheme();
  return (
    <button
      type="button"
      className="grid size-11 place-content-center rounded-full border bg-panel/75 text-copy shadow-xs hover:border-brand/50 hover:bg-brand/10 hover:text-brand"
      onClick={() =>
        setTheme(
          document.documentElement.classList.contains("dark")
            ? "light"
            : "dark",
        )
      }
    >
      <span className="hidden dark:block">
        <Moon size={18} />
        <span className="sr-only">Switch to light mode</span>
      </span>
      <span className="dark:hidden">
        <Sun size={18} />
        <span className="sr-only">Switch to dark mode</span>
      </span>
    </button>
  );
}
