"use client";
import { useRef } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";

// Scroll lock lives in globals.css (html:has(dialog.mobile-drawer[open])).
export function MobileMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  const openMenu = () => {
    if (!ref.current?.open) ref.current?.showModal();
  };

  const closeMenu = () => ref.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="grid size-11 place-content-center rounded-full border bg-panel/75 text-copy shadow-xs hover:border-brand/50 hover:bg-brand/10 hover:text-brand"
        aria-label="Open navigation"
        onClick={openMenu}
      >
        <Menu size={20} />
      </button>
      <dialog
        ref={ref}
        aria-label="Navigation"
        className="mobile-drawer fixed inset-y-0 right-0 left-auto m-0 ml-auto h-dvh max-h-none w-[min(86vw,21.5rem)] max-w-none overflow-hidden rounded-l-3xl border-0 border-l border-brand/25 bg-(--background-elevated) p-0 text-inherit shadow-[-24px_0_60px_-12px_rgba(2,8,18,0.45)] outline-none backdrop:bg-(--overlay) backdrop:backdrop-blur-md dark:border-brand/30"
        onClick={(e) => {
          // The backdrop reports the dialog itself as the target.
          if (
            e.target === e.currentTarget ||
            (e.target as Element).closest("a,button")
          )
            closeMenu();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
            <Logo />
            <button
              type="button"
              aria-label="Close navigation"
              onClick={closeMenu}
              className="grid size-10 shrink-0 place-content-center rounded-full border bg-soft/75 text-copy hover:border-brand/50 hover:bg-brand/10 hover:text-brand"
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain p-5">
            {children}
          </div>
        </div>
      </dialog>
    </div>
  );
}
