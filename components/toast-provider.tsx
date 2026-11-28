"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastKind = "success" | "error";
type Toast = { message: string; kind: ToastKind; dialog: HTMLDialogElement | null };
type ShowToast = (message: string, kind?: ToastKind) => void;
const ToastContext = createContext<ShowToast | null>(null);

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("ToastProvider is required.");
  return showToast;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("notifications");
  const [toast, setToast] = useState<Toast | null>(null);
  const floating = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = floating.current;
    if (!element?.showPopover) return;
    if (toast) {
      element.showPopover();
      return () => {
        if (element.matches(":popover-open")) element.hidePopover();
      };
    }
  }, [toast]);

  useEffect(() => {
    if (toast?.kind !== "success") return;
    const timeout = window.setTimeout(
      () => setToast(current => current === toast ? null : current),
      6000,
    );
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const showToast = useCallback<ShowToast>((message, kind = "success") => {
    // A modal makes everything outside it inert, including the toast's dismiss button.
    const dialog = kind === "error" ? document.querySelector<HTMLDialogElement>("dialog:modal") : null;
    setToast({ message, kind, dialog });
  }, []);
  const failed = toast?.kind === "error";
  const Icon = failed ? CircleAlert : CircleCheck;

  const notification = (
    <div ref={floating} popover="manual" className="pointer-events-none fixed inset-auto inset-x-4 bottom-4 z-[110] m-0 w-auto overflow-visible bg-transparent p-0 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96">
      <div className={toast ? `pointer-events-auto flex items-start gap-3 rounded-2xl border p-3 shadow-[0_12px_36px_-10px_#10182050] motion-safe:animate-[toast-enter_180ms_ease-out] ${failed
        ? "border-red-200 bg-red-50 text-red-950"
        : "border-emerald-200 bg-emerald-50 text-emerald-950"}` : ""}>
        {toast && (
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${failed ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
        )}
        <div className={toast ? "min-w-0 flex-1 self-center break-words text-sm font-semibold leading-6" : "sr-only"}>
          <p role="status" aria-atomic="true">
            {toast && !failed ? toast.message : ""}
          </p>
          <p role="alert" aria-atomic="true">
            {failed ? toast.message : ""}
          </p>
        </div>
        {toast && (
          <button
            type="button"
            aria-label={t("dismiss")}
            onClick={() => setToast(null)}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-ink/65 transition-colors hover:bg-ink/6 hover:text-ink focus-visible:outline-2 focus-visible:outline-lumi-blue"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast?.dialog ? createPortal(notification, toast.dialog) : notification}
    </ToastContext.Provider>
  );
}
