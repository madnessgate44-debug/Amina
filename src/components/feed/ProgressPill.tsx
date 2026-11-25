// src/components/feed/ProgressPill.tsx
export function ProgressPill({
  current,
  total,
  toastActive,
}: {
  current: number;
  total: number;
  toastActive: boolean;
}) {
  const topClass = toastActive ? 'top-14' : 'top-3';

  return (
    <div
      className={`fixed left-0 right-0 z-20 flex justify-center pointer-events-none transition-[top] duration-150 ${topClass}`}
    >
      <div
        dir="ltr"
        className="text-[12px] font-bold text-slate-800 bg-white border border-slate-300 shadow-sm px-3 py-1 rounded-full"
      >
        {`${current} / ${total}`}
      </div>
    </div>
  );
}
