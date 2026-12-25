"use client";

import { useEffect, useRef, useState } from "react";
import { NoPanel, QuestionPanel, YesPanel } from "@/components/display-check-panels";
import { handleDialogKey } from "@/lib/dialog-keys";
import { registerDisplayCheckSetter } from "@/lib/display-check-store";
import { readStored, writeStored } from "@/lib/safe-storage";
import { lockScroll } from "@/lib/scroll-lock";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";

const STORAGE_KEY = "display-check-dismissed";
type Answer = "question" | "yes" | "no";

export function DisplayCheckModal() {
  const [visible, setVisible] = useState(false);
  const [answer, setAnswer] = useState<Answer>("question");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<Element | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<Answer>(answer);
  answerRef.current = answer;

  useEffect(() => {
    registerDisplayCheckSetter(() => {
      setAnswer("question");
      setVisible(true);
    });
    if (readStored(STORAGE_KEY)) return;

    let idleId = 0;
    let timeoutId = 0;
    const openFirstVisit = () => {
      if (readStored(STORAGE_KEY)) return;
      setVisible(true);
    };
    const afterLoad = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(openFirstVisit, { timeout: 5000 });
        return;
      }
      timeoutId = window.setTimeout(openFirstVisit, 0);
    };
    if (document.readyState === "complete") afterLoad();
    if (document.readyState !== "complete") window.addEventListener("load", afterLoad, { once: true });

    return () => {
      window.cancelIdleCallback?.(idleId);
      window.clearTimeout(timeoutId);
      window.removeEventListener("load", afterLoad);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    previousFocusRef.current = document.activeElement;
    const unlock = lockScroll();
    const onKeyDown = (event: KeyboardEvent) => handleDialogKey(event, dialogRef.current!, dismiss);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      unlock();
      /* v8 ignore next */
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [visible]);

  // Each answer swaps the panel, so move focus to its primary button.
  useEffect(() => {
    if (visible) buttonRef.current?.focus();
  }, [visible, answer]);

  function dismiss() {
    track(ANALYTICS_EVENTS.displayCheckDismissed, { answer: answerRef.current });
    writeStored(STORAGE_KEY, "1");
    setVisible(false);
  }

  function answerDisplayCheck(nextAnswer: Exclude<Answer, "question">) {
    setAnswer(nextAnswer);
    track(ANALYTICS_EVENTS.displayCheckAnswered, { answer: nextAnswer });
  }

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={dismiss}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="display-check-title"
        className="relative max-h-[min(760px,calc(100dvh-2rem))] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="display-check-title"
          className="text-center text-xl font-semibold leading-tight text-[var(--foreground)]"
        >
          {answer === "yes" ? "Yes, you can see it." : answer === "no" ? "No, you can't." : "Can you see the symbol?"}
        </h2>

        {answer === "question" ? <QuestionPanel buttonRef={buttonRef} onAnswer={answerDisplayCheck} /> : null}
        {answer === "yes" ? <YesPanel buttonRef={buttonRef} onDone={dismiss} /> : null}
        {answer === "no" ? <NoPanel buttonRef={buttonRef} onDone={dismiss} /> : null}
      </div>
    </div>
  );
}
