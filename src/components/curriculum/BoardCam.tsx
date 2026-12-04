/**
 * The board in Noor's imagination: a full-frame screen the app draws itself from
 * the scene's display_method and board.steps. Exact numbers, never a picture.
 * One palette for every method so the child learns to recognise the place.
 */
import React from 'react';
import type { BoardSpec, BoardStep } from '../../lessons/manifest';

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

export const BoardCam: React.FC<{ board: BoardSpec; t: number; method?: string; methods?: string[]; strings?: Record<string, string> }> = ({ board, t, method, methods, strings }) => {
  // A display_methods chain shows one example several ways inside a single scene:
  // the step that names a method switches the board to that method from then on.
  const chain = methods && methods.length ? methods : null;
  let active = chain?.[0] ?? method ?? board.template;
  const live: BoardStep[] = [];
  for (const st of [...board.steps].sort((a, b) => a.t_ms - b.t_ms)) {
    if (st.t_ms > t) break;
    // The step that names a new method already belongs to that method, and drops the earlier method's steps.
    if (st.method && st.method !== active) { active = st.method; live.length = 0; }
    live.push(st);
  }
  const v = boardView({ ...board, steps: live }, t, strings);
  const tpl = chain ? active : (board.template || method || 'number_line');
  return (
    <div className="absolute inset-0" data-testid="board-cam" data-template={tpl} style={{ background: C.slate, border: `12px solid ${C.wood}` }}>
      <div className="relative flex h-full w-full flex-col gap-3 overflow-hidden px-4 py-5" dir="rtl">
        {v.title && (
          <div className="flex justify-center">
            <span className="rounded-full px-4 py-1.5 text-[13px] font-black" style={{ background: C.chalk, color: C.slateDeep }}>{v.title}</span>
          </div>
        )}
        <div className="flex min-h-0 flex-1 flex-col">
          {tpl === 'rounding_hill' && <Hill v={v} />}
          {tpl === 'base_ten_blocks' && <Blocks v={v} />}
          {tpl === 'number_line' && <Line v={v} />}
          {tpl === 'place_value' && <PlaceValue v={v} />}
          {tpl === 'coins_notes' && <Coins v={v} />}
          {(tpl === 'comparison' || tpl === 'sequence' || tpl === 'text_card') && <Science v={v} tpl={tpl} />}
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
  <span className="rounded-full px-3 py-1 text-[13px] font-black" style={{ background: tone ?? C.orange, color: C.slateDeep }}>{text}</span>
);

const Hill: React.FC<{ v: BoardView }> = ({ v }) => {
  const at = v.side === 'right' ? 84 : 34;
  return (
    <div className="relative flex-1">
      <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
        <path d="M 8 88 Q 50 -6 92 88" fill="none" stroke={C.chalk} strokeWidth="2.2" />
        <line x1="4" y1="88" x2="96" y2="88" stroke={C.chalk} strokeWidth="1.6" opacity="0.7" />
        {seen(v, 'flag_left') && <line x1="8" y1="88" x2="8" y2="70" stroke={C.mint} strokeWidth="2" />}
        {seen(v, 'flag_right') && <line x1="92" y1="88" x2="92" y2="70" stroke={C.mint} strokeWidth="2" />}
        {seen(v, 'ball') && (
          <circle cx={at} cy={v.side === 'right' ? 84 : 62} r="6" fill={C.orange} style={{ transition: 'cx 900ms ease-in-out, cy 900ms ease-in-out' }} />
        )}
      </svg>
      {seen(v, 'flag_left') && <div className="absolute bottom-[2%] start-[2%]"><Chip text={v.labels.flag_left ?? '٦٠'} tone={C.mint} /></div>}
      {seen(v, 'flag_right') && <div className="absolute bottom-[2%] end-[2%]"><Chip text={v.labels.flag_right ?? '٧٠'} tone={C.mint} /></div>}
      {seen(v, 'ball') && <div className="absolute inset-x-0 top-[6%] flex justify-center"><Chip text={v.labels.ball ?? ''} /></div>}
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

const Blocks: React.FC<{ v: BoardView }> = ({ v }) => {
  const tens = v.counts.tens_rods ?? 0;
  const ones = v.counts.ones_cubes ?? 0;
  return (
    <div className="flex flex-1 flex-col justify-center gap-4">
      {seen(v, 'tens_rods') && v.labels.tens_rods && <div className="flex justify-center"><Chip text={v.labels.tens_rods} /></div>}
      <div className="flex min-h-0 flex-1 items-stretch justify-center gap-2">
        {Array.from({ length: tens }).map((_, i) => <Rod key={i} count={10} />)}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: ones }).map((_, i) => (
          <span key={i} className="inline-block rounded-[2px]" style={{ width: 20, height: 20, background: C.chalk }} />
        ))}
        {seen(v, 'ones_cubes') && v.labels.ones_cubes && <Chip text={v.labels.ones_cubes} />}
        {seen(v, 'new_ten') && <Chip text={v.labels.new_ten ?? ''} tone={C.mint} />}
      </div>
    </div>
  );
};

const Line: React.FC<{ v: BoardView }> = ({ v }) => {
  const from = Number((v.labels.line_from ?? v.labels.n60 ?? '٦٠').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
  const to = Number((v.labels.line_to ?? v.labels.n70 ?? '٧٠').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
  const lo = Number.isFinite(from) ? from : 60;
  const hi = Number.isFinite(to) && to > lo ? to : lo + 10;
  const at = (val: number) => ((val - lo) / (hi - lo)) * 100;
  const num = (x?: string) => (x ? Number(x.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))) : NaN);
  const tgtLabel = v.labels.target ?? v.labels.answer;
  const tgtVal = num(tgtLabel);
  const tgtAt = Number.isFinite(tgtVal) ? Math.max(0, Math.min(100, at(tgtVal))) : 100;
  const dot = v.labels.dot ? Number(v.labels.dot.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))) : lo + (hi - lo) * 0.8;
  return (
    <div className="flex flex-1 flex-col justify-center gap-3">
      <svg viewBox="0 0 100 40" className="w-full" style={{ overflow: 'visible' }}>
        <line x1="0" y1="22" x2="100" y2="22" stroke={C.chalk} strokeWidth="1.6" />
        {Array.from({ length: hi - lo + 1 }).map((_, i) => {
          const val = lo + i;
          return (
            <g key={val}>
              <line x1={at(val)} y1="17" x2={at(val)} y2="27" stroke={C.chalk} strokeWidth="1.1" />
              <text x={at(val)} y="38" textAnchor="middle" fontSize="6.5" fill={C.chalk} style={{ direction: 'ltr' }}>{toIndic(val)}</text>
            </g>
          );
        })}
        {seen(v, 'dot') && <circle cx={at(dot)} cy="22" r="3.6" fill={C.orange} />}
        {(seen(v, 'target') || seen(v, 'answer')) && <circle cx={tgtAt} cy="22" r="4.4" fill="none" stroke={C.gold} strokeWidth="1.8" />}
      </svg>
      <div className="flex justify-between">
        {seen(v, 'gap_left') && <Chip text={v.labels.gap_left ?? ''} tone={C.mint} />}
        {(seen(v, 'target') || seen(v, 'answer')) && <Chip text={tgtLabel ?? ''} />}
      </div>
    </div>
  );
};

const PlaceValue: React.FC<{ v: BoardView }> = ({ v }) => {
  const split = (v.labels.digit_split ?? '٦٨').replace(/[0-9]/g, (d) => toIndic(d));
  const parts = split.split('');
  const n = parts.map((d) => Math.max(0, '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  return (
    <div className="flex flex-1 items-stretch justify-center gap-4 py-2">
      {['tens_col', 'ones_col'].map((col, i) => (
        <div key={col} className="flex flex-1 flex-col items-center justify-between rounded-2xl py-3" style={{ border: `2px ${seen(v, col) ? 'solid' : 'dashed'} ${seen(v, col) ? C.gold : C.chalk + '55'}`, background: seen(v, col) ? 'rgba(232,182,76,0.10)' : 'transparent' }}>
          <span className="text-[13px] font-black" style={{ color: C.chalk }}>{v.labels[col] ?? (i === 0 ? 'عشرات' : 'آحاد')}</span>
          <div className="flex min-h-0 w-full flex-1 items-center justify-center px-2 py-2" data-testid={`pv-blocks-${i}`}>
            {seen(v, col) && (i === 0
              ? <div className="flex h-full items-stretch justify-center gap-1.5">{Array.from({ length: n[0] }).map((_, k) => (
                  <div key={k} className="flex h-full max-h-[260px] w-5 flex-col gap-[2px] rounded-[3px] p-[2px]" style={{ background: 'rgba(232,182,76,0.14)', border: `1px solid ${C.gold}66` }}>
                    {Array.from({ length: 10 }).map((__, j) => <span key={j} className="block w-full flex-1 rounded-[1px]" style={{ background: C.chalk }} />)}
                  </div>))}</div>
              : <div className="flex max-w-[110px] flex-wrap content-center justify-center gap-1.5">{Array.from({ length: n[1] }).map((_, k) => <span key={k} className="inline-block rounded-[2px]" style={{ width: 22, height: 22, background: C.chalk }} />)}</div>)}
          </div>
          <span className="text-[52px] font-black leading-none" style={{ color: seen(v, 'digit_split') ? C.chalk : 'transparent' }}>{parts[i] ?? ''}</span>
        </div>
      ))}
    </div>
  );
};


/** The painted arm plate. Two image states (bent, extended); the board overlays Arabic labels with leader lines and a
 *  highlight on whichever muscle is contracted. Coordinates are in the 300x400 space of the 3:4 plate. */
const ARM_LABELS = { biceps: 'العضلة الأمامية', triceps: 'العضلة الخلفية', joint: 'المفصل' };
type Pt = [number, number];
const ARM_GEO = {
  flexed: {
    src: 'science/arm_flexed.webp',
    biceps: { at: [100, 150] as Pt, label: [214, 34] as Pt, from: [170, 40] as Pt, ring: { cx: 98, cy: 150, rx: 36, ry: 64, rot: -8 } },
    triceps: { at: [44, 220] as Pt, label: [96, 384] as Pt, from: [52, 372] as Pt, ring: { cx: 48, cy: 190, rx: 20, ry: 70, rot: -6 } },
    joint: { at: [112, 312] as Pt, label: [294, 366] as Pt, from: [236, 360] as Pt, ring: { cx: 112, cy: 314, rx: 30, ry: 28, rot: 0 } },
    pull: { a: [184, 268] as Pt, b: [252, 166] as Pt },
  },
  extended: {
    src: 'science/arm_extended.webp',
    biceps: { at: [97, 96] as Pt, label: [294, 70] as Pt, from: [196, 66] as Pt, ring: { cx: 96, cy: 100, rx: 20, ry: 62, rot: 4 } },
    triceps: { at: [58, 118] as Pt, label: [294, 150] as Pt, from: [196, 146] as Pt, ring: { cx: 58, cy: 118, rx: 28, ry: 56, rot: 8 } },
    joint: { at: [86, 186] as Pt, label: [294, 232] as Pt, from: [196, 228] as Pt, ring: { cx: 84, cy: 186, rx: 22, ry: 20, rot: 0 } },
    pull: { a: [128, 300] as Pt, b: [128, 230] as Pt },
  },
};
interface ArmArtProps {
  flexed: boolean;
  hot?: 'biceps' | 'triceps';
  jointHot?: boolean;
  pull?: boolean;
  showLabels?: boolean;
  compact?: boolean;
}
const ArmArt: React.FC<ArmArtProps> = ({ flexed, hot, jointHot, pull, showLabels = true, compact }) => {
  const g = flexed ? ARM_GEO.flexed : ARM_GEO.extended;
  const parts: ('biceps' | 'triceps' | 'joint')[] = ['biceps', 'triceps', 'joint'];
  return (
    <div className={`relative mx-auto w-full ${compact ? 'max-w-[250px]' : 'max-w-[310px]'}`} style={{ aspectRatio: '3 / 4' }} data-testid="arm-art" data-state={flexed ? 'flexed' : 'extended'}>
      <img src={`/${g.src}`} alt="" className="absolute inset-0 h-full w-full object-contain" draggable={false} />
      <div className="pointer-events-none absolute inset-0" style={{ boxShadow: `inset 0 0 22px 18px ${C.slate}` }} aria-hidden="true" />
      <svg viewBox="0 0 300 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <text x="10" y="16" fontSize="13" fontWeight="800" fill={C.chalk} opacity="0.85" textAnchor="start" style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>الخلف</text>
        <text x="290" y="16" fontSize="13" fontWeight="800" fill={C.chalk} opacity="0.85" textAnchor="end" style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>الأمام</text>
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

const Coins: React.FC<{ v: BoardView }> = ({ v }) => (
  <div className="flex flex-1 flex-col justify-center gap-4">
    <div className="flex flex-wrap items-center gap-2">
      {Array.from({ length: v.counts.notes ?? 0 }).map((_, i) => (
        <span key={i} className="flex h-10 w-16 items-center justify-center rounded-md text-[12px] font-black" style={{ background: C.chalk, color: C.slateDeep }}>{toIndic(10)}</span>
      ))}
      {seen(v, 'notes') && v.labels.notes && <Chip text={v.labels.notes} tone={C.mint} />}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {Array.from({ length: v.counts.coins ?? 0 }).map((_, i) => (
        <span key={i} className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-black" style={{ background: C.gold, color: C.slateDeep }}>{toIndic(1)}</span>
      ))}
      {seen(v, 'coins') && v.labels.coins && <Chip text={v.labels.coins} tone={C.mint} />}
    </div>
    {seen(v, 'answer') && <div className="flex justify-center"><Chip text={v.labels.answer ?? ''} /></div>}
  </div>
);
