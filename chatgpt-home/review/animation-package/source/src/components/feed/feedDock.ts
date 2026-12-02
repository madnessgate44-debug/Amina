export const NOOR_DOCK_HEIGHT_PX = 64;
export const NOOR_NAV_CLEARANCE_PX = 80;

export const NOOR_DOCK_CLASSES =
  'shrink-0 flex justify-end items-center px-2 h-16';

export function noorDockStyle(): { marginBottom: number } {
  return { marginBottom: NOOR_NAV_CLEARANCE_PX };
}

export const NOOR_SUMMON_ROOT_CLASSES = 'relative flex flex-col items-end gap-2';

export const NOOR_SUMMON_MENU_CLASSES =
  'absolute bottom-full end-0 mb-2 z-30 w-max max-w-[calc(100vw-1rem)] rounded-2xl bg-slate-900/95 text-white border border-white/15 p-2 flex flex-col gap-1.5 shadow-xl';
