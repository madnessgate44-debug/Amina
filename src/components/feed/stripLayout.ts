export const STAGE_ROW_CLASSES =
  'flex flex-row items-center gap-2 flex-1 min-h-[200px]';

/**
 * A question card with no picture yet must not open on half a screen of empty
 * stage: the row stops growing and the answer buttons stay above the nav.
 */
export const STAGE_ROW_QUIET_CLASSES =
  'flex flex-row items-center gap-2 flex-none min-h-0';

export const STAGE_CONTENT_CLASSES =
  'flex-1 min-w-0 flex flex-col justify-center';

export const STAGE_RAIL_CLASSES =
  'shrink-0 w-12 flex flex-col items-center gap-2 self-center';
