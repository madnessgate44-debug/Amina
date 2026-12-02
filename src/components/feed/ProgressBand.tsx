// src/components/feed/ProgressBand.tsx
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
  const percent = Math.min(100, Math.max(0, (safeCurrent / safeTotal) * 100));

  const displayText = `${safeCurrent}/${safeTotal}`;
  const ariaLabel = label ?? `${safeCurrent} / ${safeTotal}`;

  return (
    <div className="shrink-0 w-full px-4 pt-1.5 pb-1 pointer-events-none select-none">
      <div
        role="progressbar"
        aria-valuenow={safeCurrent}
        aria-valuemin={1}
        aria-valuemax={safeTotal}
        aria-label={ariaLabel}
        title={displayText}
        className="w-full h-1 rounded-full bg-white/20 overflow-hidden"
      >
        <div
          className="h-full rounded-full bg-[#e8923e]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
