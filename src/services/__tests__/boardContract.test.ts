/**
 * The board contract: every board template has a painted plate, every plate file is really there,
 * and every place the app writes on a plate sits inside that plate. A board that renders on a flat
 * field, or a label that lands off the paper, fails here instead of shipping.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BOARD_PLATES, CARD_ZONES, DESK_ZONE, ARM_ZONE, PLATE_SIZE, plateOf } from '../../lessons/boardPlates';

const root = process.cwd(); // the test runs from the repo root
const publicDir = path.join(root, 'public');
let checks = 0;
const ok = (cond: boolean, msg: string) => { assert.ok(cond, msg); checks += 1; };

// 1. every template the renderer draws has a plate
for (const t of ['base_ten_blocks', 'bar_model', 'map', 'comparison', 'sequence', 'text_card',
  'number_line', 'place_value', 'coins_notes', 'rounding_hill']) {
  ok(plateOf(t) !== null, `template ${t} has no painted plate`);
}
// A template the renderer does not draw has no plate on purpose, and the validator says so out loud
// instead of drawing a flat field (lessonManifestV3.test.ts pins that message).
ok(plateOf('tens_grouping') === null, 'an undrawn template must not claim a plate');

// 2. every plate file is on disk
for (const [tpl, file] of Object.entries(BOARD_PLATES)) {
  ok(fs.existsSync(path.join(publicDir, file)), `plate for ${tpl} is missing from public/: ${file}`);
}

// 3. every write zone sits inside the plate
const inside = (r: { x: number; y: number; w: number; h: number }) =>
  r.x >= 0 && r.y >= 0 && r.x + r.w <= PLATE_SIZE.w && r.y + r.h <= PLATE_SIZE.h;
for (const [tpl, rects] of Object.entries(CARD_ZONES)) {
  for (const r of rects) ok(inside(r), `${tpl} zone ${JSON.stringify(r)} falls outside the plate`);
}
ok(inside(DESK_ZONE), 'the desk zone falls outside the plate');
ok(inside(ARM_ZONE), 'the arm zone falls outside the plate');

// 4. card zones on one plate do not overlap each other
const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
for (const [tpl, rects] of Object.entries(CARD_ZONES)) {
  for (let i = 0; i < rects.length; i += 1) {
    for (let j = i + 1; j < rects.length; j += 1) {
      ok(!overlap(rects[i], rects[j]), `${tpl} zones ${i} and ${j} overlap`);
    }
  }
}

// 5. every board scene in every lesson names a plate that exists and is registered
const lessonsDir = path.join(publicDir, 'lessons');
let scenes = 0;
for (const id of fs.readdirSync(lessonsDir)) {
  const file = path.join(lessonsDir, id, 'manifest.json');
  if (!fs.existsSync(file)) continue;
  const m = JSON.parse(fs.readFileSync(file, 'utf8')) as { scenes?: Array<{ id?: string; board?: { plate?: string; template?: string } }> };
  for (const s of m.scenes ?? []) {
    if (!s.board) continue;
    scenes += 1;
    const plate = s.board.plate;
    ok(!!plate, `${id} ${s.id}: board scene without a plate`);
    ok(fs.existsSync(path.join(publicDir, plate as string)), `${id} ${s.id}: plate ${plate} is not on disk`);
    ok(Object.values(BOARD_PLATES).includes(plate as string), `${id} ${s.id}: plate ${plate} is not in the board plate registry`);
    ok(plateOf(s.board.template) !== null, `${id} ${s.id}: template ${s.board.template} has no plate`);
  }
}
ok(scenes > 0, 'no board scenes found to check');

console.log(`board contract: ${checks} checks passed over ${scenes} board scenes`);
