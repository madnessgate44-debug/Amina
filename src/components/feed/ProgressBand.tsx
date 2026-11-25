import React from 'react';

export interface ProgressBandProps {
  current: number;
  total: number;
  label?: string;
}

function toSafeInt(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.round(value);
}

export const ProgressBand: React.FC<ProgressBandProps> = ({
  current,
  total,
  label,
}) => {
  const safeTotal = Math.max(1, toSafeInt(total, 1));
  const rawCurrent = toSafeInt(current, 1);
  const safeCurrent = Math.min(safeTotal, Math.max(1, rawCurrent));

  const displayText = `${safeCurrent}/${safeTotal}`;
  const ariaLabel = label ?? `${safeCurrent} / ${safeTotal}`;

  return (
    <div className="shrink-0 flex justify-center pt-2 pb-1 pointer-events-none">
      <span
        aria-label={ariaLabel}
        className="text-[12px] font-bold text-slate-800 bg-white border border-slate-300 shadow-sm px-3 py-1 rounded-full"
      >
        {displayText}
      </span>
    </div>
  );
};
