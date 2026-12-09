"use client";

import { Menu, X } from "lucide-react";
import { useRef } from "react";
import { Brand } from "./brand";
import { PrimaryNav } from "./primary-nav";

const iconButton =
  "inline-flex size-11 items-center justify-center rounded-md border text-foreground-secondary transition-colors hover:bg-elevated hover:text-foreground";

/**
 * Menu button plus a drawer built on the native <dialog> element, which provides
 * focus trapping, Escape-to-close, and an inert background without extra dependencies.
 */
export function MobileNav() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        className={iconButton}
        onClick={() => dialogRef.current?.showModal()}
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Navigation menu"
        // A click on the backdrop targets the dialog element itself.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r bg-surface p-0 text-foreground backdrop:bg-black/60"
      >
        <div
          className="flex h-full flex-col gap-6 p-4"
          // Close the drawer when any link inside it is followed.
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              dialogRef.current?.close();
            }
          }}
        >
          <div className="flex items-center justify-between">
            <Brand />
            <button
              type="button"
              aria-label="Close navigation menu"
              className={iconButton}
              onClick={() => dialogRef.current?.close()}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <PrimaryNav />
        </div>
      </dialog>
    </>
  );
}
