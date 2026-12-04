/**
 * The board in Noor's imagination: a full-frame explainer screen the app draws
 * itself, step by step, from `board.steps`. Exact numbers, never a picture.
 * One palette for every lesson so the child learns to recognise the place.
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
const toIndic = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** Arabic string table for board headers and the rule bar. Digits allowed. */
export const BOARD_TEXT: Record<string, string> = {
  round_to_ten: 'نقرّب لأقرب عشرة',
  nearest_ten_rule: 'أقرب عشرة',
  five_or_more: 'خمسة أو أكتر تطلع فوق',
  less_than_five: 'أقل من خمسة تنزل تحت',
  how_many_more: 'كام ناقصة؟',
  count_tens: 'نعدّ العشرات',
};

interface Group { id: string; unit: number; count: number; visible: number; ghost: boolean; next_to?: string }
export interface BoardView {
  title?: string;
  number?: { value: number; lookAt?: number };
  groups: Group[];
  line?: { from: number; to: number; half?: boolean };
  marker?: number;
  arrows: { from: number; to: number; step?: number; style?: 'solid' | 'dashed'; at: number }[];
  chips: { text: string; at?: string; at_ms: number }[];
  rule?: string;
}

/** Everything the board shows at time `t`, derived from the steps alone. */
export function boardView(board: BoardSpec, t: number): BoardView {
  const v: BoardView = { groups: [], arrows: [], chips: [] };
  for (const st of [...board.steps].sort((a, b) => a.t_ms - b.t_ms)) {
    if (st.t_ms > t) break;
    apply(v, st, t);
  }
  return v;
}

function apply(v: BoardView, st: BoardStep, t: number) {
  const text = st.text_key ? (BOARD_TEXT[st.text_key] ?? st.text_key) : st.text;
  switch (st.op) {
    case 'title':
      if (text) v.title = text;
      break;
    case 'number':
      v.number = { value: st.value ?? 0, lookAt: st.look_at };
      break;
    case 'blocks': {
      const count = st.count ?? 0;
      const stagger = st.stagger_ms ?? 120;
      const visible = Math.max(0, Math.min(count, Math.floor((t - st.t_ms) / stagger) + 1));
      v.groups.push({ id: st.id ?? `g${v.groups.length}`, unit: st.unit ?? 1, count, visible, ghost: false, next_to: st.next_to });
      break;
    }
    case 'ghost':
      v.groups.push({ id: st.id ?? `gh${v.groups.length}`, unit: st.unit ?? 1, count: st.count ?? 0, visible: st.count ?? 0, ghost: true, next_to: st.next_to });
      break;
    case 'line':
      v.line = { from: st.from ?? 0, to: st.to ?? 10, half: st.half };
      break;
    case 'marker':
      v.marker = st.move_to !== undefined ? st.move_to : (st.value ?? 0);
      break;
    case 'arrow':
      v.arrows.push({ from: st.from ?? 0, to: st.to ?? 0, step: st.step, style: st.style ?? 'solid', at: st.t_ms });
      break;
    case 'chip':
      if (text || st.value !== undefined) v.chips.push({ text: text ?? toIndic(st.value ?? 0), at: st.at, at_ms: st.t_ms });
      break;
    case 'rule':
      if (text) v.rule = text;
      break;
    case 'erase':
      if (st.id) v.groups = v.groups.filter((g) => g.id !== st.id);
      break;
    default:
      break;
  }
}

const Cell: React.FC<{ ghost?: boolean; tall?: boolean }> = ({ ghost, tall }) => (
  <span
    className="inline-block rounded-[1.5px]"
    style={{
      width: tall ? 16 : 14,
      height: tall ? 6 : 14,
      background: ghost ? 'transparent' : C.chalk,
      border: ghost ? `1px dashed ${C.mint}` : 'none',
      opacity: ghost ? 0.9 : 1,
    }}
  />
);

const Block: React.FC<{ unit: number; ghost?: boolean }> = ({ unit, ghost }) => {
  if (unit >= 10) {
    // A ten is a rod of ten cells: exact, countable at a glance, never a dot grid.
    return (
      <span className="flex flex-col items-center gap-[2px] rounded-[4px] p-[3px]" style={{ background: ghost ? 'transparent' : 'rgba(232,182,76,0.14)', border: ghost ? `1px dashed ${C.mint}` : `1px solid ${C.gold}66` }}>
        {Array.from({ length: 10 }).map((_, i) => <Cell key={i} ghost={ghost} tall />)}
      </span>
    );
  }
  return <Cell ghost={ghost} />;
};

export const BoardCam: React.FC<{ board: BoardSpec; t: number }> = ({ board, t }) => {
  const v = boardView(board, t);
  const digits = v.number ? String(v.number.value).split('') : [];
  const lineX = (val: number) => (v.line && v.line.to > v.line.from ? ((val - v.line.from) / (v.line.to - v.line.from)) * 100 : 0);

  return (
    <div className="absolute inset-0" data-testid="board-cam" style={{ background: C.slate, border: `12px solid ${C.wood}` }}>
      <div className="relative h-full w-full overflow-hidden" dir="rtl">
        {v.title && (
          <div className="absolute inset-x-0 top-[4%] flex justify-center">
            <span className="rounded-full px-4 py-1.5 text-[13px] font-black" style={{ background: C.chalk, color: C.slateDeep }}>{v.title}</span>
          </div>
        )}

        {v.number && (
          <div className="absolute inset-x-0 top-[13%] flex justify-center" dir="ltr">
            <div className="flex items-center gap-1 text-[64px] font-black leading-none" style={{ color: C.chalk }}>
              {digits.map((d, i) => (
                <span
                  key={`${d}-${i}`}
                  className="rounded-lg px-1"
                  style={v.number!.lookAt === i ? { color: C.gold, boxShadow: `inset 0 0 0 3px ${C.gold}`, background: 'rgba(232,182,76,0.12)' } : undefined}
                >
                  {toIndic(Number(d))}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="absolute inset-x-[6%] top-[32%] flex flex-col gap-4">
          {v.groups.map((g) => {
            const chips = v.chips.filter((c) => c.at === g.id);
            return (
              <div key={g.id} data-group={g.id} data-visible={g.visible} className="flex items-center gap-2">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {Array.from({ length: g.count }).map((_, i) => (
                    <span key={i} style={{ opacity: i < g.visible ? 1 : 0, transition: 'opacity 160ms ease-out' }}>
                      <Block unit={g.unit} ghost={g.ghost} />
                    </span>
                  ))}
                </div>
                {chips.map((c) => (
                  <span key={c.at_ms} className="rounded-full px-2 py-0.5 text-[12px] font-black" style={{ background: C.orange, color: C.slateDeep }}>{c.text}</span>
                ))}
              </div>
            );
          })}
        </div>

        {v.chips.some((c) => !c.at) && (
          <div className="absolute inset-x-[6%] top-[30%] flex justify-end gap-2">
            {v.chips.filter((c) => !c.at).map((c) => (
              <span key={c.at_ms} className="rounded-full px-2.5 py-0.5 text-[13px] font-black" style={{ background: C.orange, color: C.slateDeep }}>{c.text}</span>
            ))}
          </div>
        )}

        {v.line && (
          <div className="absolute inset-x-[6%] top-[58%]">
            <svg viewBox="0 0 100 42" className="w-full" style={{ overflow: 'visible' }}>
              <line x1="0" y1="22" x2="100" y2="22" stroke={C.chalk} strokeWidth="1.6" />
              {Array.from({ length: v.line.to - v.line.from + 1 }).map((_, i) => {
                const val = v.line!.from + i;
                const x = lineX(val);
                return (
                  <g key={val}>
                    <line x1={x} y1="17" x2={x} y2="27" stroke={C.chalk} strokeWidth="1.1" />
                    <text x={x} y="40" textAnchor="middle" fontSize="7" fill={C.chalk} opacity="0.92" style={{ direction: 'ltr' }}>{toIndic(val)}</text>
                  </g>
                );
              })}
              {v.line.half && (
                <>
                  <line x1="50" y1="4" x2="50" y2="30" stroke={C.mint} strokeWidth="1.8" strokeDasharray="3 2" />
                  <text x="50" y="1" textAnchor="middle" fontSize="7" fill={C.mint} style={{ direction: 'ltr' }}>{toIndic((v.line.from + v.line.to) / 2)}</text>
                </>
              )}
              {v.arrows.map((a) => {
                const x1 = lineX(a.from); const x2 = lineX(a.to);
                return (
                  <g key={`${a.from}-${a.to}-${a.at}`}>
                    <path
                      d={`M ${x1} 18 Q ${(x1 + x2) / 2} -6 ${x2} 18`}
                      fill="none"
                      stroke={C.gold}
                      strokeWidth="1.8"
                      strokeDasharray={a.style === 'dashed' ? '3 2' : undefined}
                    />
                    {a.step !== undefined && (
                      <text x={(x1 + x2) / 2} y="-7" textAnchor="middle" fontSize="7" fill={C.gold} style={{ direction: 'ltr' }}>{`+${toIndic(a.step)}`}</text>
                    )}
                  </g>
                );
              })}
              {v.marker !== undefined && (
                <circle cx={lineX(v.marker)} cy="22" r="3.6" fill={C.orange} style={{ transition: 'cx 700ms ease-in-out' }} />
              )}
            </svg>
          </div>
        )}

        {v.rule && (
          <div className="absolute inset-x-[6%] bottom-[5%] flex justify-center">
            <span className="rounded-2xl px-4 py-2 text-[13px] font-black" style={{ background: C.chalk, color: C.slateDeep }}>{v.rule}</span>
          </div>
        )}
      </div>
    </div>
  );
};
