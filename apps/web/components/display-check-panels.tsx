/* eslint-disable @next/next/no-img-element -- gain-map JPEGs must reach the browser unchanged */

import type { Ref } from "react";

const EXAMPLES = [
  { src: "/appearance/alps-ultrahdr.jpg", alt: "Snowy alpine peaks above a sea of clouds at sunset" },
  { src: "/appearance/coast-ultrahdr.jpg", alt: "A hiker on a rocky ridge above sunlit green hills" },
  { src: "/appearance/peaks-ultrahdr.jpg", alt: "The Milky Way above snow-covered mountain peaks" },
] as const;

type ButtonRef = Ref<HTMLButtonElement>;

export function QuestionPanel({ buttonRef, onAnswer }: { buttonRef: ButtonRef; onAnswer: (answer: "yes" | "no") => void }) {
  return (
    <>
      <div className="my-5 flex justify-center">
        <img
          src="/display-check/test.jpg"
          className="gainmap-image aspect-square w-48 rounded-[var(--radius)] border border-[var(--border)] object-cover"
          width={200}
          height={200}
          alt="HDR display test with a hidden symbol inside a bright square"
          fetchPriority="high"
        />
      </div>
      <p className="mx-auto max-w-sm text-center text-sm leading-6 text-[var(--muted)]">
        If the symbol is visible inside the bright square, this display can show the Ultra effect.
      </p>
      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => onAnswer("yes")}
          className="rounded-[calc(var(--radius)-2px)] bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onAnswer("no")}
          className="rounded-[calc(var(--radius)-2px)] border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm font-bold text-[var(--foreground)] transition hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] hover:bg-[var(--panel-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          No
        </button>
      </div>
    </>
  );
}

export function YesPanel({ buttonRef, onDone }: { buttonRef: ButtonRef; onDone: () => void }) {
  return (
    <div className="mt-5 space-y-5 text-center">
      <p className="text-sm leading-6 text-[var(--muted)]">
        This display can show brightness above SDR white, so Ultra text and gain map images should read as brighter than normal white.
      </p>
      <button
        ref={buttonRef}
        onClick={onDone}
        className="block w-full rounded-[calc(var(--radius)-2px)] bg-[var(--accent)] px-4 py-2.5 text-center text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        Done
      </button>
    </div>
  );
}

export function NoPanel({ buttonRef, onDone }: { buttonRef: ButtonRef; onDone: () => void }) {
  return (
    <div className="mt-5 space-y-5">
      <p className="text-center text-sm leading-6 text-[var(--muted)]">
        It is hard to show what this display cannot show. That is why this feature is frustrating to explain: on the wrong screen, the extra brightness collapses back into ordinary white. These photos help demonstrate the effect.
      </p>
      <div className="grid grid-cols-3 gap-2" aria-label="Photos that help show the Ultra effect">
        {EXAMPLES.map((example) => (
          <img
            key={example.src}
            src={example.src}
            alt={example.alt}
            width={180}
            height={180}
            className="gainmap-image aspect-square w-full rounded-[calc(var(--radius)-2px)] border border-[var(--border)] object-cover"
          />
        ))}
      </div>
      <button
        ref={buttonRef}
        onClick={onDone}
        className="block w-full rounded-[calc(var(--radius)-2px)] bg-[var(--accent)] px-4 py-2.5 text-center text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        Done
      </button>
    </div>
  );
}
