import React, { useId, useState } from "react";

export interface TreasureHuntCardProps {
  title: string;
  instruction: string;
  bookLabel: string;
  page: number;
  pageLabel: string;
  doneLabel: string;
  hintLabel: string;
  hintText: string;
  rtl: boolean;
  onFound: () => void;
}

export function TreasureHuntCard({
  title,
  instruction,
  bookLabel,
  page,
  pageLabel,
  doneLabel,
  hintLabel,
  hintText,
  rtl,
  onFound,
}: TreasureHuntCardProps) {
  const [found, setFound] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const hintId = useId();

  const handleDoneClick = () => {
    if (found) {
      return;
    }
    setFound(true);
    onFound();
  };

  return (
    <section
      dir={rtl ? "rtl" : "ltr"}
      aria-label={title}
      style={{
        backgroundColor: "var(--th-bg, #fbf6ee)",
        color: "var(--th-ink, #132a29)",
      }}
      className="relative mx-auto flex min-h-dvh w-full max-w-[430px] min-w-[360px] flex-col justify-between gap-6 px-5 py-6 text-[14px] leading-relaxed select-none motion-safe:transition-colors motion-safe:duration-200 motion-reduce:transition-none"
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <span
            style={{
              backgroundColor: "var(--th-chip-bg, rgba(15, 95, 92, 0.12))",
              color: "var(--th-accent, #0f5f5c)",
              borderColor: "var(--th-accent-border, rgba(15, 95, 92, 0.28))",
            }}
            className="inline-flex min-h-[48px] items-center rounded-full border px-4 text-[14px] font-semibold tracking-wide"
          >
            Maquette
          </span>
        </div>

        <header className="flex flex-col gap-2.5">
          <h1
            style={{ color: "var(--th-accent, #0f5f5c)" }}
            className="text-[22px] leading-snug font-bold tracking-tight"
          >
            {title}
          </h1>
          <p
            style={{ color: "var(--th-body, #1f3534)" }}
            className="text-[15px] leading-relaxed"
          >
            {instruction}
          </p>
        </header>

        <div
          role="group"
          aria-label={`${bookLabel}, ${pageLabel} ${page}`}
          style={{
            backgroundColor: "var(--th-badge-bg, #f2e8d5)",
            borderColor: "var(--th-accent, #0f5f5c)",
            color: "var(--th-accent, #0f5f5c)",
          }}
          className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 rounded-2xl border-2 px-5 py-4"
        >
          <div className="flex items-center gap-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6 shrink-0"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            <span className="text-[16px] font-bold">{bookLabel}</span>
          </div>

          <span
            data-testid="page-badge"
            style={{
              backgroundColor: "var(--th-accent, #0f5f5c)",
              color: "var(--th-on-accent, #fbf6ee)",
            }}
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-1.5 rounded-xl px-4 text-[16px] font-bold tabular-nums"
          >
            <span>{pageLabel}</span>
            <bdi dir="ltr">{page}</bdi>
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            aria-expanded={showHint}
            aria-controls={hintId}
            onClick={() => setShowHint((prev) => !prev)}
            style={{
              backgroundColor: "var(--th-secondary-bg, transparent)",
              color: "var(--th-accent, #0f5f5c)",
              borderColor: "var(--th-accent, #0f5f5c)",
            }}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 text-[15px] font-semibold motion-safe:transition-transform motion-safe:active:scale-[0.99] motion-reduce:transition-none"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>{hintLabel}</span>
          </button>

          {showHint && (
            <div
              id={hintId}
              role="region"
              aria-label={hintLabel}
              style={{
                backgroundColor: "var(--th-hint-bg, #f6efe2)",
                borderColor: "var(--th-hint-border, rgba(15, 95, 92, 0.35))",
                color: "var(--th-body, #1f3534)",
              }}
              className="rounded-2xl border px-4 py-3.5 text-[14px] leading-relaxed"
            >
              {hintText}
            </div>
          )}
        </div>
      </div>

      <div className="pt-2">
        <button
          type="button"
          disabled={found}
          aria-pressed={found}
          onClick={handleDoneClick}
          style={{
            backgroundColor: found
              ? "var(--th-confirmed-bg, #0b4745)"
              : "var(--th-accent, #0f5f5c)",
            color: "var(--th-on-accent, #fbf6ee)",
            opacity: found ? 0.9 : 1,
          }}
          className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-[16px] font-bold disabled:cursor-default motion-safe:transition-transform motion-safe:active:scale-[0.99] motion-reduce:transition-none"
        >
          {found && (
            <svg
              aria-hidden="true"
              data-testid="confirmed-check-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
          <span>{doneLabel}</span>
        </button>
      </div>
    </section>
  );
}

export default TreasureHuntCard;
