/**
 * The board in Noor's imagination: a full-frame screen the app draws itself from
 * the scene's display_method and board.steps. Exact numbers, never a picture.
 * One palette for every method so the child learns to recognise the place.
 */
import React from 'react';
import type { BoardSpec, BoardStep } from '../../lessons/manifest';
import { BOARD_PLATES, CARD_ZONES, DESK_ZONE, ARM_ZONE, PLATE_SIZE } from '../../lessons/boardPlates';
import { EGYPT_PATH, NILE_PATH, NILE_ROSETTA, NILE_DAMIETTA, NILE_DELTA } from '../../lessons/egyptMap';

const INK = '#3b2a1a';

const C = {
  slate: '#14343b',
  slateDeep: '#0f272c',
  chalk: '#f4efe1',
  gold: '#e8b64c',
  orange: '#e2833f',
  mint: '#7fc4a8',
  wood: '#8a5a33',
};
const toIndic = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** Arabic string table for board labels. Digits allowed, Latin digits are not used. */
export const BOARD_TEXT: Record<string, string> = {
  round_to_ten: 'نقرّب لأقرب عشرة',
  nearest_ten_rule: 'أقرب عشرة',
  five_or_more: 'خمسة أو أكتر تطلع فوق',
  less_than_five: 'أقل من خمسة تنزل تحت',
  how_many_more: 'كام ناقصة؟',
  count_tens: 'نعدّ العشرات',
  hill_left: '٦٠',
  hill_right: '٧٠',
  n60: '٦٠',
  n68: '٦٨',
  n70: '٧٠',
  n30: '٣٠',
  tens6: '٦ عشرات',
  ones8: '٨ آحاد',
  near_word: 'الأقرب',
  tens_label: 'عشرات',
  ones_label: 'آحاد',
  coin30: '٣ ورقات × ١٠',
  coin4: '٤ جنيه',
};

export interface BoardView {
  /** element id -> the label the app draws for it, once its step has arrived */
  labels: Record<string, string>;
  counts: Record<string, number>;
  order: string[];
  side?: 'left' | 'right';
  title?: string;
}

/** Everything the board shows at time `t`, derived from the steps alone. */
export function boardView(board: BoardSpec, t: number, strings?: Record<string, string>): BoardView {
  const v: BoardView = { labels: {}, counts: {}, order: [] };
  for (const st of [...board.steps].sort((a, b) => a.t_ms - b.t_ms)) {
    if (st.t_ms > t) break;
    apply(v, st, t, strings);
  }
  return v;
}

function text(st: BoardStep, strings?: Record<string, string>): string | undefined {
  if (st.text_key) return strings?.[st.text_key] ?? BOARD_TEXT[st.text_key] ?? st.text_key;
  return st.text;
}

function apply(v: BoardView, st: BoardStep, t: number, strings?: Record<string, string>) {
  const label = text(st, strings);
  if (st.op === 'title') { if (label) v.title = label; return; }
  if (st.op === 'move') { v.side = st.to === 'right' ? 'right' : st.to === 'left' ? 'left' : v.side; return; }
  if (st.op === 'rule') { if (label) v.labels.rule = label; if (!v.order.includes('rule')) v.order.push('rule'); return; }
  if (st.element) {
    if (!v.order.includes(st.element)) v.order.push(st.element);
    if (label) v.labels[st.element] = label;
    if (st.count !== undefined) v.counts[st.element] = st.count;
    if (st.from_key) v.labels.line_from = strings?.[st.from_key] ?? BOARD_TEXT[st.from_key] ?? st.from_key;
    if (st.to_key) v.labels.line_to = strings?.[st.to_key] ?? BOARD_TEXT[st.to_key] ?? st.to_key;
  }
  // the older block ops still feed the same view
  if (st.op === 'blocks' && st.id) {
    const stagger = st.stagger_ms ?? 120;
    v.counts[st.id] = Math.max(0, Math.min(st.count ?? 0, Math.floor((t - st.t_ms) / stagger) + 1));
    if (!v.order.includes(st.id)) v.order.push(st.id);
  }
}

const seen = (v: BoardView, el: string) => v.order.includes(el);

/** The scene's own clock: when each element's step landed, and how far through the scene we are. */
export interface Tm {
  t: number;
  end: number;
  at: (el: string, op?: string) => number | undefined;
  ramp: (t0?: number, t1?: number) => number;
}
export const makeTm = (steps: BoardStep[], t: number, dur?: number): Tm => {
  const ordered = [...steps].sort((a, b) => a.t_ms - b.t_ms);
  const end = dur && dur > 0 ? dur : (ordered.length ? ordered[ordered.length - 1].t_ms + 1200 : t + 1);
  return {
    t,
    end,
    at: (el, op) => ordered.find((s) => s.element === el && (!op || s.op === op))?.t_ms,
    ramp: (t0, t1) => (t0 === undefined ? 0 : Math.min(1, Math.max(0, (t - t0) / Math.max(1, (t1 ?? end) - t0)))),
  };
};

export const BoardCam: React.FC<{ board: BoardSpec; t: number; dur?: number; method?: string; methods?: string[]; strings?: Record<string, string>; sceneId?: string }> = ({ board, t, dur, method, methods, strings, sceneId }) => {
  // A display_methods chain shows one example several ways inside a single scene:
  // the step that names a method switches the board to that method from then on.
  const chain = methods && methods.length ? methods : null;
  let active = chain?.[0] ?? method ?? board.template;
  // The board's choreography is written as beats, not seconds. When the line is longer than the beats,
  // stretch them so the drawing keeps moving for the whole line instead of stopping halfway.
  const lastBeat = board.steps.reduce((m, st) => Math.max(m, st.t_ms), 0);
  // The hill is the one board whose first beat has to land early: the number must be on the path for most
  // of the line, so its beats are not stretched.
  const isHill = (board.template || method) === 'rounding_hill';
  const cardBoard = ['comparison', 'sequence', 'text_card'].includes(Object.keys(BOARD_PLATES).find((k) => BOARD_PLATES[k] === board.plate) ?? '');
  // A card board is read, not drawn: stretching its beats to the end of the line leaves a paper blank
  // for most of the scene, so its beats stop at 1.6x.
  const paperBoard = ['comparison', 'text_card'].includes(Object.keys(BOARD_PLATES).find((k) => BOARD_PLATES[k] === board.plate) ?? '');
  const stretch = !isHill && dur && dur > 0 && lastBeat > 0 && lastBeat < dur * 0.8 ? Math.min(paperBoard ? 1 : cardBoard ? 1.6 : 3, (dur * 0.9) / lastBeat) : 1;
  const beats: BoardStep[] = stretch === 1 ? board.steps : board.steps.map((st) => ({ ...st, t_ms: Math.round(st.t_ms * stretch) }));
  const live: BoardStep[] = [];
  for (const st of [...beats].sort((a, b) => a.t_ms - b.t_ms)) {
    if (st.t_ms > t) break;
    // The step that names a new method already belongs to that method, and drops the earlier method's steps.
    if (st.method && st.method !== active) { active = st.method; live.length = 0; }
    live.push(st);
  }
  const v = boardView({ ...board, steps: live }, t, strings);
  const tpl = chain ? active : (board.template || method || 'number_line');
  // The scene names its painted plate and there is no fallback: a board drawn on a flat field is the
  // failure that shipped three empty scenes, so a missing plate stops the render here, by scene id.
  const plate = board.plate;
  if (!plate) throw new Error(`board scene ${sceneId ?? tpl} has no painted plate (schema 3.2 requires one)`);
  // The paper on screen decides where content goes, not a chained display_method: if a scene switches
  // method mid-way the plate does not change with it, so the slots follow the plate.
  const plateTpl = Object.keys(BOARD_PLATES).find((k) => BOARD_PLATES[k] === plate) ?? tpl;
  // A sequence scene with one step does not belong on the five-strip plate: one line on a narrow
  // strip and four empty cards reads as a broken board. A lone step is written on the single sheet
  // instead, the way a teacher would set it down.
  // Counted from the scene's own steps, not from the steps that have fired: a plate that changes
  // mid-scene because the second step arrived is a jump on screen.
  const labelled = board.steps.filter((st) => st.text_key && (strings?.[st.text_key] ?? '').trim()).length;
  // Three steps on a five-strip plate leaves two empty cards and a thin line on each of the rest.
  // Up to three steps are written stacked on the single sheet, which fills the paper; only a scene
  // that fills four or five strips uses the strip plate.
  const soloSheet = plateTpl === 'sequence' && labelled <= 3;
  const shownPlate = soloSheet ? 'board/text_card_plate.png' : plate;
  const shownTpl = soloSheet ? 'text_card' : plateTpl;
  // Per-element motion: the timeline says when an element appears and where it goes, the app turns
  // that into continuous movement over the rest of the scene.
  const tm = makeTm(beats, t, dur);
  const hillMove = tm.at('ball', 'move');
  const uProgress = hillMove === undefined ? 0 : tm.ramp(hillMove);
  // A move in the hill scene only leans the number toward that ten and wobbles there: the picture
  // must not answer the question the next scene asks.
  const wobble = Math.sin(uProgress * Math.PI * 6) * (1 - uProgress) * 0.03;
  const hillU = 0.5 + 0.22 * uProgress + wobble;
  const hillTrail: [number, number][] = tm.at('ball') !== undefined
    ? Array.from({ length: 14 }, (_, i) => HILL_BEZ(0.5 + (hillU - 0.5) * (i / 13)))
    : [];
  return (
    <div className="absolute inset-0" data-testid="board-cam" data-template={tpl} data-plate={plate} style={{ background: '#f0e2c6', border: `12px solid ${C.wood}` }}>
      <img src={`/${shownPlate}`} alt="" aria-hidden="true" draggable={false} decoding="sync" className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-90 blur-lg" />
      <img src={`/${shownPlate}`} alt="" aria-hidden="true" draggable={false} decoding="sync" className="pointer-events-none absolute inset-0 h-full w-full object-contain" data-testid="board-plate" />
      {isCardTpl(shownTpl) && (
        <svg viewBox={`0 0 ${PLATE_W} ${PLATE_H}`} preserveAspectRatio="xMidYMid meet" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" data-testid="plate-slots">
          <PlateSlots v={v} tpl={shownTpl} tm={tm} />
        </svg>
      )}
      <div className="relative flex h-full w-full flex-col gap-3 overflow-hidden px-4 py-5" dir="rtl">
        {v.title && (
          <div className="flex justify-center">
            <span className="rounded-full px-4 py-1.5 text-[13px] font-black" style={{ background: C.chalk, color: C.slateDeep }}>{v.title}</span>
          </div>
        )}
        <div className="flex min-h-0 flex-1 flex-col">
          {tpl === 'rounding_hill' && <Hill v={v} u={hillU} trail={hillTrail} plate={plate} />}
          {tpl === 'base_ten_blocks' && <Blocks v={v} tm={tm} ink={INK} />}
          {tpl === 'number_line' && <Line v={v} tm={tm} ink={INK} />}
          {tpl === 'place_value' && <PlaceValue v={v} tm={tm} ink={INK} />}
          {tpl === 'coins_notes' && <Coins v={v} tm={tm} ink={INK} />}
          {tpl === 'map' && <MapBoard v={v} ink={INK} />}
          {tpl === 'bar_model' && <BarModel v={v} ink={INK} />}
          {!isCardTpl(shownTpl) && tpl !== 'rounding_hill' && tpl !== 'base_ten_blocks' && tpl !== 'number_line' && tpl !== 'place_value' && tpl !== 'coins_notes' && tpl !== 'map' && tpl !== 'bar_model' && <Science v={v} tpl={tpl} />}
        </div>
        {v.labels.rule && (
          <div className="flex justify-center">
            <span className="rounded-2xl px-4 py-2 text-[13px] font-black" style={{ background: C.chalk, color: C.slateDeep }}>{v.labels.rule}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const Chip: React.FC<{ text: string; tone?: string }> = ({ text, tone }) => (
  <span dir="rtl" className="rounded-full px-3 py-1 text-[13px] font-black" style={{ ...ARABIC, background: tone ?? C.orange, color: C.slateDeep }}>{text}</span>
);

/** A point on the painted path: bottom left, up over the crest, down to the bottom right. */
export const HILL_BEZ = (u: number): [number, number] => {
  const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
  return [a * 22 + b * 56 + c * 80, a * 96 + b * -10 + c * 96];
};

/** The painted hill plate with the number riding its path: the chip and the ball move down the painted
 *  track toward the right signpost, leaving a dashed trail, while the plate stays still behind them. */
const Hill: React.FC<{ v: BoardView; u: number; trail: [number, number][]; plate: string }> = ({ v, u, trail, plate }) => {
  const [bx, by] = HILL_BEZ(u);
  const d = trail.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl" data-testid="hill-board" data-u={u.toFixed(3)}>
      <img src={`/${plate}`} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        {seen(v, 'ball') && trail.length > 1 && (
          <path d={d} fill="none" stroke={C.orange} strokeWidth="1.1" strokeDasharray="2.5 2" opacity="0.9" />
        )}
        {seen(v, 'ball') && <circle cx={bx} cy={by} r="4.4" fill={C.orange} stroke={C.chalk} strokeWidth="0.7" />}
      </svg>
      {seen(v, 'flag_left') && (
        <div className="absolute" style={{ left: '7%', top: '78%', transform: 'translate(-50%,-50%)' }}>
          <span className="rounded-md px-2.5 py-1 text-[15px] font-black shadow" style={{ background: C.chalk, color: C.slateDeep, border: `2px solid ${C.mint}` }}>{v.labels.flag_left ?? '٦٠'}</span>
        </div>
      )}
      {seen(v, 'flag_right') && (
        <div className="absolute" style={{ left: '88%', top: '80%', transform: 'translate(-50%,-50%)' }}>
          <span className="rounded-md px-2.5 py-1 text-[15px] font-black shadow" style={{ background: C.chalk, color: C.slateDeep, border: `2px solid ${C.mint}` }}>{v.labels.flag_right ?? '٧٠'}</span>
        </div>
      )}
      {seen(v, 'ball') && (
        <div className="absolute" style={{ left: `${bx}%`, top: `${by}%`, transform: 'translate(-50%,-150%)' }}>
          <Chip text={v.labels.ball ?? ''} />
        </div>
      )}
    </div>
  );
};

const Rod: React.FC<{ count: number; label?: string }> = ({ count, label }) => (
  <div className="flex flex-col items-center gap-1">
    <div className="flex h-full w-9 flex-col gap-[2px] rounded-[4px] p-[3px]" style={{ background: 'rgba(232,182,76,0.14)', border: `1px solid ${C.gold}66` }}>
      {Array.from({ length: 10 }).map((_, i) => <span key={i} className="block w-full flex-1 rounded-[1.5px]" style={{ background: C.chalk }} />)}
    </div>
    {label && <span className="text-[11px] font-black" style={{ color: C.chalk }}>{label}</span>}
    <span className="sr-only">{count}</span>
  </div>
);

const Blocks: React.FC<{ v: BoardView; tm: Tm; ink?: string }> = ({ v, tm, ink = C.chalk }) => {
  const tens = v.counts.tens_rods ?? 0;
  const ones = v.counts.ones_cubes ?? 0;
  const onesT = tm.at('ones_cubes');
  const moveT = tm.at('ones_cubes', 'move');
  const newTenT = tm.at('new_ten');
  // The cubes drop in one at a time, then slide into a ten frame that still shows the slots still missing.
  const shown = onesT === undefined ? 0 : Math.min(ones, Math.floor((tm.t - onesT) / 150) + 1);
  const into = moveT === undefined ? 0 : tm.ramp(moveT, moveT + 1100);
  const inFrame = moveT !== undefined && into > 0.45;
  const lit = newTenT !== undefined && tm.t >= newTenT;
  const need = Math.max(0, 10 - ones);
  return (
    <div className="flex flex-1 flex-col justify-center gap-4">
      {seen(v, 'tens_rods') && v.labels.tens_rods && <div className="flex justify-center"><Chip text={v.labels.tens_rods} /></div>}
      <div className="flex min-h-0 flex-1 items-stretch justify-center gap-2">
        {Array.from({ length: tens }).map((_, i) => <Rod key={i} count={10} />)}
      </div>
      {inFrame ? (
        <div className="flex flex-col items-center gap-2" data-testid="ten-frame" data-lit={lit ? '1' : '0'}>
          <div className="flex h-[190px] w-11 flex-col gap-[2px] rounded-[5px] p-[3px]"
            style={{ background: lit ? 'rgba(127,196,168,0.28)' : 'rgba(255,250,235,0.35)', border: `1.5px solid ${lit ? C.mint : C.wood}` }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} className="block w-full flex-1 rounded-[1.5px]"
                style={{
                  background: i < ones ? 'linear-gradient(160deg, #f6e6c6 0%, #d9b075 100%)' : i < ones + need && lit ? C.mint : 'transparent',
                  border: i < ones ? 'none' : `1px dashed ${C.gold}99`,
                }} />
            ))}
          </div>
          {need > 0 && <Chip text={toIndic(need)} tone={lit ? C.mint : C.gold} />}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: shown }).map((_, i) => (
            <span key={i} className="inline-block rounded-[2px]" style={{ width: 20, height: 20, background: 'linear-gradient(160deg, #f6e6c6 0%, #d9b075 100%)', border: '1px solid #8a5a33' }} />
          ))}
          {seen(v, 'ones_cubes') && v.labels.ones_cubes && <Chip text={v.labels.ones_cubes} />}
        </div>
      )}
      {seen(v, 'new_ten') && v.labels.new_ten && <div className="flex justify-center"><Chip text={v.labels.new_ten} tone={C.mint} /></div>}
    </div>
  );
};

const Line: React.FC<{ v: BoardView; tm: Tm; ink?: string }> = ({ v, tm, ink = C.chalk }) => {
  const num = (x?: string) => (x ? Number(x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))) : NaN);
  const fromRaw = num(v.labels.line_from ?? v.labels.n60);
  const toRaw = num(v.labels.line_to ?? v.labels.n70);
  const lo = Number.isFinite(fromRaw) ? fromRaw : 60;
  const hi = Number.isFinite(toRaw) && toRaw > lo ? toRaw : lo + 10;
  const at = (val: number) => ((val - lo) / (hi - lo)) * 100;
  const tgtLabel = v.labels.target ?? v.labels.answer;
  const tgtVal = num(tgtLabel);
  const dotLabel = num(v.labels.dot);
  const dotT = tm.at('dot');
  const tgtT = tm.at('target') ?? tm.at('answer');
  const dotHome = Number.isFinite(dotLabel) ? dotLabel : lo + (hi - lo) * 0.8;
  // The dot walks the ticks from the left end to its number, then on to the answer.
  let dotVal = lo;
  if (dotT !== undefined && tm.t >= dotT) {
    if (tgtT !== undefined && tm.t >= tgtT) dotVal = dotHome + ((Number.isFinite(tgtVal) ? tgtVal : hi) - dotHome) * tm.ramp(tgtT);
    else dotVal = lo + (dotHome - lo) * tm.ramp(dotT, tgtT);
  }
  const steps = Number.isFinite(tgtVal) ? Math.abs(tgtVal - dotHome) : 0;
  return (
    <div className="flex flex-1 flex-col justify-center gap-3">
      <svg viewBox="0 0 100 46" className="w-full shrink-0" style={{ overflow: 'visible' }}>
        <line x1="0" y1="20" x2="100" y2="20" stroke={ink} strokeWidth="1.6" />
        {Array.from({ length: hi - lo + 1 }).map((_, i) => {
          const val = lo + i;
          return (
            <g key={val}>
              <line x1={at(val)} y1="15" x2={at(val)} y2="25" stroke={ink} strokeWidth="1.1" />
              <text x={at(val)} y="36" textAnchor="middle" fontSize="7" fill={ink} style={{ direction: 'ltr' }}>{toIndic(val)}</text>
            </g>
          );
        })}
        {seen(v, 'target') && steps > 0 && (
          <g data-testid="step-ticks">
            <line x1={at(dotHome)} y1="20" x2={at(tgtVal)} y2="20" stroke={C.orange} strokeWidth="2.4" />
            {Array.from({ length: steps }).map((_, i) => {
              const vv = dotHome + Math.sign(tgtVal - dotHome) * (i + 1);
              return <line key={i} x1={at(vv)} y1="12" x2={at(vv)} y2="28" stroke={C.orange} strokeWidth="2.2" />;
            })}
          </g>
        )}
        {seen(v, 'dot') && <circle cx={at(dotVal)} cy="20" r="3.6" fill={C.orange} />}
        {(seen(v, 'target') || seen(v, 'answer')) && <circle cx={at(Number.isFinite(tgtVal) ? tgtVal : hi)} cy="20" r="4.4" fill="none" stroke={C.gold} strokeWidth="1.8" />}
      </svg>
      <div className="flex justify-between">
        {seen(v, 'gap_left') && <Chip text={v.labels.gap_left ?? ''} tone={C.mint} />}
        {(seen(v, 'target') || seen(v, 'answer')) && <Chip text={tgtLabel ?? ''} />}
      </div>
    </div>
  );
};

const PlaceValue: React.FC<{ v: BoardView; tm: Tm; ink?: string }> = ({ v, tm, ink = C.chalk }) => {
  const split = (v.labels.digit_split ?? '٦٨').replace(/[0-9]/g, (d) => toIndic(d));
  const parts = split.split('');
  const n = parts.map((d) => Math.max(0, '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const tensT = tm.at('tens_col');
  const onesT = tm.at('ones_col');
  // Rods and cubes land one at a time, so the column is being built, not pasted in.
  const rodsShown = tensT === undefined ? 0 : Math.min(n[0], Math.floor((tm.t - tensT) / 200) + 1);
  const cubesShown = onesT === undefined ? 0 : Math.min(n[1], Math.floor((tm.t - onesT) / 150) + 1);
  // The two painted trays on pv_plate.png, as fractions of the frame.
  const TRAYS = [{ left: '6%', top: '25%', width: '42%', height: '45%' }, { left: '53%', top: '25%', width: '42%', height: '45%' }];
  return (
    <div className="relative flex-1">
      {['tens_col', 'ones_col'].map((col, i) => (
        <div
          key={col}
          className="absolute flex flex-col items-center justify-between rounded-2xl px-1 py-2"
          style={{ ...TRAYS[i], background: 'transparent' }}
        >
          <span className="rounded-full px-2 py-0.5 text-[13px] font-black" style={{ color: ink, background: 'rgba(255,250,235,0.75)' }}>{v.labels[col] ?? (i === 0 ? 'عشرات' : 'آحاد')}</span>
          <div className="flex min-h-0 w-full flex-1 items-start justify-center px-1 py-1" data-testid={`pv-blocks-${i}`}>
            {seen(v, col) && (i === 0
              ? <div className="flex h-full items-stretch justify-center gap-1">{Array.from({ length: rodsShown }).map((_, k) => (
                  <div key={k} className="flex h-full w-[14px] flex-col gap-[2px] rounded-[3px] p-[2px]" style={{ background: 'linear-gradient(180deg, #d9a05b 0%, #c2803f 100%)', border: `1px solid ${C.wood}`, boxShadow: '0 2px 3px rgba(60,40,20,0.3)' }}>
                    {Array.from({ length: 10 }).map((__, j) => <span key={j} className="block w-full flex-1 rounded-[1px]" style={{ background: '#f3e3c4', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }} />)}
                  </div>))}</div>
              : <div className="flex max-w-[110px] flex-wrap content-start justify-center gap-1.5">{Array.from({ length: cubesShown }).map((_, k) => <span key={k} className="inline-block rounded-[3px]" style={{ width: 22, height: 22, background: 'linear-gradient(160deg, #f6e6c6 0%, #d9b075 100%)', border: '1px solid #8a5a33', boxShadow: '0 2px 3px rgba(60,40,20,0.3)' }} />)}</div>)}
          </div>
          <span className="text-[46px] font-black leading-none" style={{ color: seen(v, 'digit_split') ? ink : 'transparent' }}>{parts[i] ?? ''}</span>
        </div>
      ))}
    </div>
  );
};

/** The painted arm plate. Two image states (bent, extended); the board overlays Arabic labels with leader lines and a
 *  highlight on whichever muscle is contracted. Coordinates are in the 300x400 space of the 3:4 plate. */
const ARM_LABELS = { biceps: 'البايسبس', triceps: 'العضلة الخلفية', joint: 'المفصل' };
type Pt = [number, number];
/* Fitted to the two keyed child arm plates: the arm sits on its own transparent field, so every label goes in an
 * empty corner of the 300x400 plate and its leader line reaches in to the muscle it names. */
const ARM_GEO = {
  flexed: {
    src: 'board/arm_bent_child.png',
    biceps: { at: [64, 152] as Pt, label: [6, 44] as Pt, from: [58, 62] as Pt, ring: { cx: 62, cy: 165, rx: 26, ry: 58, rot: -25 } },
    triceps: { at: [46, 240] as Pt, label: [6, 392] as Pt, from: [60, 380] as Pt, ring: { cx: 44, cy: 222, rx: 16, ry: 52, rot: -18 } },
    joint: { at: [150, 286] as Pt, label: [294, 392] as Pt, from: [232, 380] as Pt, ring: { cx: 147, cy: 273, rx: 30, ry: 26, rot: 0 } },
    pull: { a: [172, 240] as Pt, b: [196, 150] as Pt },
  },
  extended: {
    src: 'board/arm_straight_child.png',
    biceps: { at: [118, 108] as Pt, label: [6, 100] as Pt, from: [88, 104] as Pt, ring: { cx: 136, cy: 106, rx: 24, ry: 60, rot: 0 } },
    triceps: { at: [174, 140] as Pt, label: [294, 330] as Pt, from: [200, 322] as Pt, ring: { cx: 170, cy: 112, rx: 16, ry: 52, rot: 4 } },
    joint: { at: [138, 190] as Pt, label: [6, 250] as Pt, from: [66, 250] as Pt, ring: { cx: 147, cy: 178, rx: 24, ry: 22, rot: 0 } },
    pull: { a: [128, 300] as Pt, b: [128, 215] as Pt },
  },
};
interface ArmArtProps {
  flexed: boolean;
  hot?: 'biceps' | 'triceps';
  jointHot?: boolean;
  pull?: boolean;
  showLabels?: boolean;
  compact?: boolean;
  /** On a sheet the drawing may take most of the paper; on a desk it stays small. */
  wide?: boolean;
}
const ArmArt: React.FC<ArmArtProps> = ({ flexed, hot, jointHot, pull, showLabels = true, compact, wide }) => {
  const g = flexed ? ARM_GEO.flexed : ARM_GEO.extended;
  const parts: ('biceps' | 'triceps' | 'joint')[] = ['biceps', 'triceps', 'joint'];
  return (
    <div className={`relative mx-auto w-full ${wide ? 'max-w-[470px]' : compact ? 'max-w-[250px]' : 'max-w-[310px]'}`} style={{ aspectRatio: '3 / 4' }} data-testid="arm-art" data-state={flexed ? 'flexed' : 'extended'}>
      <img src={`/${g.src}`} alt="" className="absolute inset-0 h-full w-full object-contain" draggable={false} />
      {/* the arm plate is keyed to transparency, so it needs no box behind it */}
      <svg viewBox="0 0 300 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {hot && (() => { const r = g[hot].ring; return <ellipse cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry} transform={`rotate(${r.rot} ${r.cx} ${r.cy})`} fill="none" stroke={C.gold} strokeWidth="4" strokeDasharray="1 0" opacity="0.95" data-testid="muscle-ring" />; })()}
        {jointHot && (() => { const r = g.joint.ring; return <ellipse cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry} fill="none" stroke={C.gold} strokeWidth="4" data-testid="joint-ring" />; })()}
        {pull && (() => {
          // The arrow runs along the forearm, just beside it, in the direction the forearm moves.
          const [x1, y1] = g.pull.a; const [x2, y2] = g.pull.b;
          const dx = x2 - x1; const dy = y2 - y1; const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len; const uy = dy / len;
          const hx = x2 + ux * 4; const hy = y2 + uy * 4;
          const px = -uy; const py = ux;
          const base = [x2 - ux * 18, y2 - uy * 18];
          return (
            <g data-testid="pull-arrow">
              <line x1={x1} y1={y1} x2={base[0]} y2={base[1]} stroke={C.orange} strokeWidth="7" strokeLinecap="round" />
              <polygon points={`${base[0] + px * 14},${base[1] + py * 14} ${base[0] - px * 14},${base[1] - py * 14} ${hx},${hy}`} fill={C.orange} />
            </g>
          );
        })()}
        {showLabels && parts.map((k) => {
          const t = g[k];
          const label = ARM_LABELS[k];
          const lit = (k === hot) || (k === 'joint' && jointHot);
          return (
            <g key={k}>
              <line x1={t.from[0]} y1={t.from[1]} x2={t.at[0]} y2={t.at[1]} stroke={C.chalk} strokeWidth="1.6" opacity="0.9" />
              <circle cx={t.at[0]} cy={t.at[1]} r="3.6" fill={C.chalk} stroke={C.slateDeep} strokeWidth="1" />
              <text x={t.label[0]} y={t.label[1]} textAnchor={t.label[0] > 150 ? 'end' : 'start'} fontSize="17" fontWeight="800" fill={lit ? C.gold : C.chalk} stroke={C.slateDeep} strokeWidth="3.5" paintOrder="stroke" style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>{label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* The painted plates carry their own paper: cards on the sequence plate, two sheets on the comparison
 * plate, one sheet on the text_card plate. Content goes on those zones, never floating in the middle of
 * the board. Coordinates are the plate's own pixels (875x1313), drawn through an SVG that slices exactly
 * the way the plate image covers the frame, so a slot lands on its card at any screen size. */
const PLATE_W = PLATE_SIZE.w;
const PLATE_H = PLATE_SIZE.h;
type Rect = { x: number; y: number; w: number; h: number };
const isCardTpl = (tpl: string) => tpl === 'comparison' || tpl === 'sequence' || tpl === 'text_card';
/* The zones live with the plates, so the renderer and the board contract test read one table. */
const CARD_SLOTS: Record<string, Rect[]> = CARD_ZONES;
const DESK_SLOT: Rect = DESK_ZONE;
const ARM_SLOT: Rect = ARM_ZONE;
/* Every Arabic label states its own font and direction: a chip that inherits a font stack without
 * Cairo or Tajawal can fall back to a face that does not join Arabic letters. */
const ARABIC = { fontFamily: "'Cairo','Tajawal',system-ui,sans-serif", direction: 'rtl' as const };

const SlotBox: React.FC<{ r: Rect; size?: number; children: React.ReactNode }> = ({ r, size = 30, children }) => (
  <foreignObject x={r.x} y={r.y} width={r.w} height={r.h}>
    <div dir="rtl" style={{ ...ARABIC, display: 'flex', height: '100%', width: '100%', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 6, overflow: 'hidden', textAlign: 'center', color: INK, fontSize: size, fontWeight: 800, lineHeight: 1.28, whiteSpace: 'normal', wordBreak: 'break-word' }}>
      <div style={{ width: '100%', maxWidth: '100%', overflowWrap: 'anywhere' }}>{children}</div>
    </div>
  </foreignObject>
);

/* ---- The pencil -------------------------------------------------------------------------------
 * Words on the paper are written, not pasted: each line is revealed from its right end as the pencil
 * rides the ink edge, so the sheet fills the way a teacher fills it. It is a wipe with a pencil on the
 * edge, not stroke-order handwriting: Arabic stroke order cannot be recovered from a font outline.
 * It lives in the text_card template, so every lesson that writes on this sheet gets it. */
const WRITE_MS = 1100;
/* A sheet line has to sit on one line for the edge to track the letters, so the size follows the length. */
const fitSize = (s: string) => (s.length <= 14 ? 54 : s.length <= 26 ? 42 : 34);
const writeP = (tm: Tm | undefined, el: string, i: number): number => {
  if (!tm) return 1;
  const start = tm.at(el) ?? 1200 * i;
  const end = Math.min(start + WRITE_MS, Math.max(start + 400, tm.end - 200));
  return Math.min(1, Math.max(0, (tm.t - start) / Math.max(1, end - start)));
};
/* After the words, the same pencil draws the rule under them: the sheet keeps moving for the whole
 * line instead of sitting finished for the last two seconds, which is what the hold gate catches. */
const RULE_LEN = 620;
const PencilRule: React.FC<{ p: number; lift?: number }> = ({ p, lift = 0 }) => {
  const writing = p > 0 && (p < 1 || lift < 1);
  return (
    <div style={{ position: 'relative', width: '70%', marginTop: 4 }} data-testid="pencil-rule" data-p={p.toFixed(2)}>
      <svg viewBox="0 0 600 40" style={{ width: '100%', height: 40, display: 'block' }} aria-hidden="true">
        <path d="M594 22 C 440 8, 150 8, 6 26" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity="0.5" strokeDasharray={RULE_LEN} strokeDashoffset={RULE_LEN * (1 - p)} />
      </svg>
    </div>
  );
};

const WrittenLine: React.FC<{ label: string; size: number; p: number }> = ({ label, size, p }) => {
  const writing = p > 0 && p < 1;
  return (
    <div data-testid="written-line" data-p={p.toFixed(2)} style={{ position: 'relative', width: 'fit-content', maxWidth: '100%', display: 'flex', justifyContent: 'center', opacity: p > 0 ? 1 : 0 }}>
      <span style={{ display: 'inline-block', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, clipPath: p >= 1 ? undefined : `inset(0 0 0 ${(1 - p) * 100}%)` }}>{label}</span>
    </div>
  );
};

const PlateSlots: React.FC<{ v: BoardView; tpl: string; tm?: Tm }> = ({ v, tpl, tm }) => {
  const has = (e: string) => seen(v, e);
  const slots = CARD_SLOTS[tpl] ?? [];
  const armEl = ['arm_flex_diagram', 'arm_extend_diagram', 'praise_card'].find(has);
  const rest = v.order.filter((e) => v.labels[e] && e !== armEl && e !== 'rule' && e !== 'title');

  // comparison: one sheet each, the sheet's own heading at the top and the drawing or the words under it
  if (tpl === 'comparison') {
    const left = rest[0];
    const right = rest[1];
    return (
      <>
        <SlotBox r={slots[0]} size={44}>
          {armEl && <span style={{ fontSize: 30 }}>{v.labels[armEl]}</span>}
          {left && <span>{v.labels[left]}</span>}
          {armEl && <div style={{ width: '92%' }}><ArmArt wide flexed showLabels={false} hot="biceps" pull={has('praise_card') || has('highlight_pull')} /></div>}
        </SlotBox>
        <SlotBox r={slots[1]} size={44}>
          {armEl ? (
            <>
              <span>{'الذراع مفرود'}</span>
              <div style={{ width: '92%' }}><ArmArt wide flexed={false} showLabels={false} /></div>
            </>
          ) : (right && <span>{v.labels[right]}</span>)}
        </SlotBox>
        {rest.slice(2).map((e, i) => <SlotBox key={e} r={DESK_SLOT} size={26}><span>{v.labels[e]}</span></SlotBox>)}
      </>
    );
  }

  // text_card: the answer line is the sheet's headline, set large in the upper third, with the drawing
  // or the keyword chips under it so the paper is used rather than a small line in an empty field.
  if (tpl === 'text_card') {
    const extra = rest.filter((e) => e !== armEl);
    // The sheet is the whole card, so the sheet is used top to bottom: the line large in the upper
    // third, an ink rule under it, then a hand-drawn sketch of what the words are about. A sheet with
    // one small line and two thirds of empty paper is the failure this replaces.
    const words = extra.map((e) => v.labels[e] ?? '').join(' ');
    const lastStart = tm && extra.length ? (tm.at(extra[extra.length - 1]) ?? 1200 * (extra.length - 1)) : 0;
    const ruleStart = lastStart + 1600;
    const ruleEnd = tm ? tm.end - 1200 : 1;
    const ruleP = tm ? Math.min(1, Math.max(0, (tm.t - ruleStart) / Math.max(1, ruleEnd - ruleStart))) : 1;
    const lift = tm ? Math.min(1, Math.max(0, (tm.t - ruleEnd) / 1200)) : 1;
    const sketch = /مصر|نيل|موقع|طول|عرض|مناخ|جغر|خريط/.test(words) ? 'map' : '';
    return (
      <foreignObject x={slots[0].x} y={slots[0].y} width={slots[0].w} height={slots[0].h}>
        <div dir="rtl" style={{ ...ARABIC, display: 'flex', height: '100%', width: '100%', flexDirection: 'column', alignItems: 'center', justifyContent: sketch ? 'center' : 'flex-end', gap: 22, paddingTop: 34, paddingBottom: sketch ? 30 : 132, paddingLeft: 26, paddingRight: 26, overflow: 'hidden', textAlign: 'center', color: INK, fontWeight: 800, lineHeight: 1.3 }}>
          {armEl && <span style={{ fontSize: 46 }}>{v.labels[armEl]}</span>}
          {extra.map((e, i) => <WrittenLine key={e} label={v.labels[e] ?? ''} size={armEl ? 42 : fitSize(v.labels[e] ?? '')} p={writeP(tm, e, i)} />)}
          {armEl && <div style={{ width: '94%' }}><ArmArt wide flexed showLabels={false} hot="biceps" pull={has('praise_card') || has('highlight_pull')} /></div>}
          {!armEl && <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: sketch ? 132 : 44 }}><PencilRule p={ruleP} lift={lift} /></div>}
          {sketch === 'map' && (
            <svg viewBox="0 0 100 100" style={{ width: '82%', height: 380 }} aria-hidden="true" data-testid="text-card-sketch">
              <path d={EGYPT_PATH} fill="rgba(59,42,26,0.06)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
              <path d={NILE_PATH} fill="none" stroke={C.mint} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <path d={NILE_ROSETTA} fill="none" stroke={C.mint} strokeWidth="2.1" strokeLinecap="round" />
              <path d={NILE_DAMIETTA} fill="none" stroke={C.mint} strokeWidth="2.1" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </foreignObject>
    );
  }

  // sequence: one step per card, in order; anything past the third card sits on the desk below.
  // The strips are narrow, so the type is set as large as the strip carries: a lone step is written
  // down its card like a label, not left as a small line in the middle of an empty card.
  const solo = rest.length === 1;
  return (
    <>
      {slots.map((r, i) => {
        const e = rest[i];
        if (!e) return null;
        return <SlotBox key={e} r={r} size={30}><span>{v.labels[e]}</span></SlotBox>;
      })}
      {armEl && (
        <SlotBox r={ARM_SLOT}>
          <div style={{ width: 268 }}>
            <ArmArt flexed={armEl !== 'arm_extend_diagram'} showLabels={false} hot="biceps" pull={has('praise_card') || has('highlight_pull')} />
          </div>
        </SlotBox>
      )}
      {rest.slice(slots.length).map((e) => <SlotBox key={e} r={DESK_SLOT} size={26}><span>{v.labels[e]}</span></SlotBox>)}
    </>
  );
};

const Science: React.FC<{ v: BoardView; tpl: string }> = ({ v, tpl }) => {
  const has = (e: string) => seen(v, e);
  const tone = (e: string) => (/contract|short|pull|step1/.test(e) ? C.orange : /relax|long/.test(e) ? C.mint : C.chalk);
  const labelled = v.order.filter((e) => v.labels[e]);
  const centre = 'flex min-h-0 flex-1 items-center justify-center';

  // s02 / s06: the same painted arm, only the state changes.
  if (has('arm_flex_diagram') || has('arm_extend_diagram')) {
    const flexed = has('arm_flex_diagram');
    const hot = has('biceps_contract') ? 'biceps' : has('triceps_contract') ? 'triceps' : undefined;
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <div className={centre}><ArmArt flexed={flexed} hot={hot} /></div>
        <div className="flex flex-col items-center gap-1.5">{labelled.map((e) => <Chip key={e} text={v.labels[e]} tone={tone(e)} />)}</div>
      </div>
    );
  }

  // s04: the answer on the arm: biceps lit and the pull arrow on the forearm.
  if (has('praise_card')) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <div className={centre}><ArmArt flexed hot="biceps" pull /></div>
        <div className="flex justify-center"><Chip text={v.labels.praise_card} tone={C.mint} /></div>
      </div>
    );
  }

  // s04r: the three steps on a rail, the arm above with the current step lit on it.
  if (tpl === 'sequence' && has('step1_contract')) {
    const steps = ['step1_contract', 'pull_bone', 'joint_bend'];
    const shown = steps.filter((e) => has(e));
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <div className={centre}><ArmArt compact flexed hot="biceps" pull={has('pull_bone')} jointHot={has('joint_bend')} showLabels={false} /></div>
        <div className="flex flex-col items-stretch" data-testid="step-rail">
          {shown.map((e, k) => {
            const last = k === shown.length - 1;
            return (
              <React.Fragment key={e}>
                {k > 0 && <svg viewBox="0 0 24 14" className="mx-auto h-4 w-6" aria-hidden="true" data-testid="step-arrow"><path d="M12 1v9m0 0l-5-5m5 5l5-5" fill="none" stroke={C.orange} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                <div className="rounded-xl px-4 py-2 text-center" style={{ background: last ? C.chalk : C.chalk + 'bb', color: C.slateDeep, borderInlineStart: `8px solid ${last ? C.orange : C.mint}` }}>
                  <span className="text-[15px] font-black leading-snug">{v.labels[e]}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  }

  // s08: muscles pull, never push: the arrow along the forearm, one rule chip under the drawing.
  if (has('card_rule')) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <div className={centre}><ArmArt flexed hot="biceps" pull={has('highlight_pull')} showLabels={false} /></div>
        <div className="flex flex-col items-center gap-1.5">
          <Chip text={v.labels.card_rule} tone={C.chalk} />
          {has('highlight_pull') && <Chip text={v.labels.highlight_pull} tone={C.orange} />}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-center gap-3">
      {labelled.map((e) => <div key={e} className="mx-auto"><Chip text={v.labels[e]} tone={tone(e)} /></div>)}
    </div>
  );
};

/** A bar model: one bar split into the parts the step marks, the total above it, and any side panels below.
 *  Segment widths follow the numbers in the labels, so ٥ and ٣ really do sit 5 to 3. */
const numOf = (s?: string) => {
  if (!s) return NaN;
  const latin = s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g, '.');
  const m = latin.match(/[\d.]+/);
  return m ? Number(m[0]) : NaN;
};

const BarModel: React.FC<{ v: BoardView; ink?: string }> = ({ v, ink = C.chalk }) => {
  const parts = ['bar1', 'bar2', 'bar3'].filter((e) => seen(v, e));
  const weights = parts.map((e) => { const n = numOf(v.labels[e]); return Number.isFinite(n) && n > 0 ? n : 1; });
  const total = seen(v, 'total') ? v.labels.total : undefined;
  const top = seen(v, 'bar_top') ? v.labels.bar_top : undefined;
  const panels = ['left_panel', 'right_panel'].filter((e) => seen(v, e));
  return (
    <div className="flex flex-1 flex-col justify-center gap-3">
      {top && <div className="flex justify-center"><Chip text={top} tone={C.mint} /></div>}
      {total && (
        <div className="flex flex-col items-center gap-1">
          <Chip text={total} tone={C.gold} />
          <svg viewBox="0 0 100 6" className="w-full" style={{ maxWidth: 220 }} aria-hidden="true">
            <path d="M2 1 v4 M2 4 h96 M98 1 v4" fill="none" stroke={C.gold} strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
      )}
      <div className="flex h-16 w-full overflow-hidden rounded-xl" style={{ border: `2px solid ${C.wood}`, background: 'rgba(255,250,235,0.45)' }} data-testid="bar-model">
        {parts.length > 0 ? parts.map((e, i) => (
          <div key={e} className="flex items-center justify-center text-[26px] font-black"
            style={{
              flexGrow: weights[i], flexBasis: 0,
              background: i % 2 ? 'rgba(232,182,76,0.26)' : 'rgba(127,196,168,0.22)',
              borderInlineStart: i ? `2px solid ${C.wood}` : undefined,
              color: ink,
            }}>
            {v.labels[e] ?? ''}
          </div>
        )) : <div className="flex-1" />}
      </div>
      {panels.length > 0 && (
        <div className="flex gap-3">
          {panels.map((e) => (
            <div key={e} className="flex flex-1 items-center justify-center rounded-xl px-3 py-4 text-[22px] font-black"
              style={{ background: 'rgba(255,250,235,0.55)', border: `2px solid ${C.wood}`, color: ink }}>{v.labels[e]}</div>
          ))}
        </div>
      )}
    </div>
  );
};

/** A drawn map of Egypt: the country outline, the Nile running south to north into a delta fan, and whatever the
 *  scene marks on it, latitude lines, the Tropic of Cancer, or the border cross. */

const MapBoard: React.FC<{ v: BoardView; ink?: string }> = ({ v, ink = C.chalk }) => {
  const has = (e: string) => seen(v, e);
  const titleEl = ['egypt_map', 'delta_map', 'borders_map'].find((e) => v.labels[e]);
  const chips = v.order.filter((e) => v.labels[e] && e !== titleEl);
  const fertile = has('fertile_land');
  const fan = has('delta') || has('triangle_shape');
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <style>{'@keyframes mapdraw{from{stroke-dashoffset:240}to{stroke-dashoffset:0}}@keyframes mapmark{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}'}</style>
      {titleEl && <div className="flex justify-center"><Chip text={v.labels[titleEl] ?? ''} tone={C.chalk} /></div>}
      <div className="relative min-h-0 flex-1">
        <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="xMidYMid meet" data-testid="map-board">
          <path d={EGYPT_PATH} fill="rgba(59,42,26,0.07)" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          {has('river_path') && (
            <path d={NILE_PATH} fill="none" stroke={C.mint} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="240" style={{ animation: 'mapdraw 1.4s ease-out forwards' }} />
          )}
          {fan && (
            <>
              <path d={NILE_DELTA} fill={fertile ? 'rgba(127,196,168,0.55)' : 'rgba(232,182,76,0.35)'}
                stroke={fertile ? C.mint : C.gold} strokeWidth="1.2" strokeLinejoin="round"
                style={{ animation: 'mapmark .6s ease-out forwards' }} />
              <path d={NILE_ROSETTA} fill="none" stroke={C.mint} strokeWidth="1.6" strokeLinecap="round" />
              <path d={NILE_DAMIETTA} fill="none" stroke={C.mint} strokeWidth="1.6" strokeLinecap="round" />
            </>
          )}
          {has('lat_lines') && [29, 42, 55, 69].map((y) => (
            <line key={y} x1="10" y1={y} x2="90" y2={y} stroke={ink} strokeWidth="0.8" strokeDasharray="3 3" opacity="0.5" />
          ))}
          {has('tropic_cancer') && <line x1="10" y1="72.5" x2="90" y2="72.5" stroke={C.orange} strokeWidth="1.4" strokeDasharray="5 3" />}
          {has('north_south_lines') && (
            <g stroke={C.gold} strokeWidth="1.2" strokeDasharray="4 3" opacity="0.9">
              <line x1="50" y1="12" x2="50" y2="92" />
              <line x1="12" y1="50" x2="92" y2="50" />
            </g>
          )}
        </svg>
      </div>
      <div className="flex flex-col items-center gap-1.5">
        {chips.map((e) => <Chip key={e} text={v.labels[e] ?? ''} tone={/fertile|delta|tropic/.test(e) ? C.mint : C.chalk} />)}
      </div>
    </div>
  );
};

const Coins: React.FC<{ v: BoardView; tm: Tm; ink?: string }> = ({ v, tm, ink = C.chalk }) => {
  const countFrom = (s?: string) => { const n = numOf(s); return Number.isFinite(n) ? n : 0; };
  const notes = v.counts.notes ?? countFrom(v.labels.notes);
  const coins = v.counts.coins ?? countFrom(v.labels.coins);
  const notesT = tm.at('notes');
  const coinsT = tm.at('coins');
  const lineT = tm.at('line');
  // Notes land one at a time, then the coins on top of them.
  const nShown = notesT === undefined ? 0 : Math.min(notes, Math.floor((tm.t - notesT) / 220) + 1);
  const cShown = coinsT === undefined ? 0 : Math.min(coins, Math.floor((tm.t - coinsT) / 180) + 1);
  return (
    <div className="flex flex-1 flex-col justify-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: nShown }).map((_, i) => (
          <span key={i} className="relative flex h-14 w-24 items-center justify-center overflow-hidden rounded-[4px]" style={{ background: 'linear-gradient(160deg, #fbf0d6 0%, #efdcb4 55%, #e6cf9f 100%)', border: '1px solid #b08a4a', boxShadow: '0 2px 4px rgba(60,40,20,0.35), inset 0 0 0 3px rgba(176,138,74,0.35)' }}>
            <span className="absolute inset-1 rounded-[3px]" style={{ border: '1px dashed rgba(138,90,51,0.45)' }} />
            <span className="relative text-[13px] font-black leading-none" style={{ color: '#5a3a1c' }}>١٠ جنيه</span>
          </span>
        ))}
        {seen(v, 'notes') && v.labels.notes && <Chip text={v.labels.notes} tone={C.mint} />}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: cShown }).map((_, i) => (
          <span key={i} className="flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-black" style={{ background: 'radial-gradient(circle at 35% 30%, #f5d489 0%, #d9a441 55%, #a9741f 100%)', color: '#4a2f10', border: '1px solid #8a5a33', boxShadow: '0 2px 3px rgba(60,40,20,0.35)' }}>{toIndic(1)}</span>
        ))}
        {seen(v, 'coins') && v.labels.coins && <Chip text={v.labels.coins} tone={C.mint} />}
      </div>
      {lineT !== undefined && tm.t >= lineT && <div className="w-full shrink-0" style={{ height: 170 }}><Line v={v} tm={tm} ink={ink} /></div>}
      {seen(v, 'answer') && <div className="flex justify-center"><Chip text={v.labels.answer ?? ''} /></div>}
    </div>
  );
};
