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

export const BOARD_TEMPLATES = Object.keys(BOARD_PLATES);

/** What a board step may draw on, as percentages of the frame: below the title band, above the caption band. */
export const SAFE_ZONE = { x: 3, y: 9, w: 94, h: 76 };
