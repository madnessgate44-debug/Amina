/**
 * One painted plate per board template.
 *
 * A board scene must name the plate it draws on. There is deliberately no fallback surface: a board
 * that renders on a flat field is the exact failure that shipped three empty scenes, so the schema,
 * the validator and the renderer all refuse a board without a plate instead of quietly drawing one.
 *
 * Paths are relative to public/.
 */
export const BOARD_PLATES: Record<string, string> = {
  rounding_hill: 'board/hill_plate.png',
  number_line: 'board/line_plate2.png',
  place_value: 'board/pv_plate.png',
  coins_notes: 'board/coins_plate.png',
  base_ten_blocks: 'board/base_ten_blocks_plate.png',
  bar_model: 'board/bar_model_plate.png',
  map: 'board/map_plate.png',
  comparison: 'board/comparison_plate.png',
  sequence: 'board/sequence_plate.png',
  text_card: 'board/text_card_plate.png',
};

export type BoardRect = { x: number; y: number; w: number; h: number };
export const PLATE_SIZE = { w: 875, h: 1313 };

/** Where the app may write on each plate, in the plate's own pixels. The renderer draws only here. */
export const CARD_ZONES: Record<string, BoardRect[]> = {
  sequence: [
    { x: 214, y: 410, w: 128, h: 474 },
    { x: 374, y: 410, w: 128, h: 474 },
    { x: 529, y: 410, w: 128, h: 474 },
  ],
  comparison: [
    { x: 62, y: 252, w: 336, h: 792 },
    { x: 487, y: 252, w: 336, h: 792 },
  ],
  text_card: [{ x: 112, y: 168, w: 656, h: 930 }],
};
export const DESK_ZONE: BoardRect = { x: 40, y: 935, w: 795, h: 300 };
export const ARM_ZONE: BoardRect = { x: 205, y: 888, w: 470, h: 360 };

/** The plate a template draws on, or null when the template is unknown. */
export const plateOf = (template: string | undefined): string | null =>
  (template && BOARD_PLATES[template]) || null;

export const BOARD_TEMPLATES = Object.keys(BOARD_PLATES);

/** What a board step may draw on, as percentages of the frame: below the title band, above the caption band. */
export const SAFE_ZONE = { x: 3, y: 9, w: 94, h: 76 };
