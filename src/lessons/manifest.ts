/**
 * Lesson scene manifest, schema_version 3. The spec lives in
 * docs/LESSON_SCENE_MANIFEST.md and the scenes agent owns it: any change there
 * bumps schema_version and this file follows. All paths are relative to public/.
 *
 * v3 adds two cameras: `noor_cam` (she is seated at the table) and `board_cam`
 * (a full-frame explainer screen the app draws from `board.steps`). A lesson
 * cuts between them; the voice never cuts.
 */
export interface ManifestRect { x: number; y: number; w: number; h: number }
export interface ManifestObject { id: string; label?: string; count?: number; arrangement?: string }
export type OverlayAction = 'show' | 'hide' | 'count' | 'highlight' | 'pulse';
export interface ManifestOverlay { t_ms: number; action: OverlayAction; object: string; count?: number; to?: number; rect?: ManifestRect }
export type SceneKind = 'hook' | 'explain' | 'ask' | 'react' | 'reexplain' | 'praise' | 'recall' | 'practice' | 'close';
export type Cam = 'noor_cam' | 'board_cam';

/** Pose ids in the shared bank. Noor never points at a board, so there is no board pose. */
export const POSE_BANK = ['talk_front', 'listen_tilt', 'think', 'encourage', 'gentle_correct', 'celebrate', 'wave_close', 'hook_tray'] as const;
export type Pose = (typeof POSE_BANK)[number];

export interface ManifestCut { in?: 'cut' | 'dissolve'; ms?: number }

export type BoardOp = 'title' | 'number' | 'blocks' | 'ghost' | 'line' | 'marker' | 'arrow' | 'chip' | 'rule' | 'pulse' | 'erase' | 'hold' | 'draw' | 'mark' | 'move' | 'item' | 'caption_card';
export interface BoardStep {
  t_ms: number;
  op: BoardOp;
  /** Arabic string table key, or literal text. Digits allowed. */
  text_key?: string;
  text?: string;
  id?: string;
  count?: number;
  /** 10 draws a bar of ten cells, 1 a single cell. */
  unit?: number;
  stagger_ms?: number;
  next_to?: string;
  value?: number;
  look_at?: number;
  from?: number;
  /** A count target, or where a `move` takes its element. */
  to?: number | string;
  half?: boolean;
  step?: number;
  move_to?: number;
  at?: string;
  style?: 'solid' | 'dashed';
  ms?: number;
  /** Named element the app draws inside the template (hill, ball, tens_rods, ...). */
  element?: string;
  from_key?: string;
  to_key?: string;
  /** In a display_methods chain, which method this step belongs to. */
  method?: string;
}
export interface BoardSpec {
  template: string;
  /** The painted plate this board draws on, relative to public/. Required: a board has no flat fallback. */
  plate: string;
  palette?: string;
  steps: BoardStep[];
}

export interface ManifestChoice { id: string; label: string; correct: boolean; accept_phrases?: string[]; next?: string; /** board element a board_tap choice names */ target?: string }
export interface ManifestExpect {
  mode: 'tap' | 'voice' | 'tap_or_voice';
  /** `chips` on the wood strip, or `board_tap` on a board_cam ask. */
  surface?: 'chips' | 'board_tap';
  prompt_overlay?: string;
  choices: ManifestChoice[];
  retry_next?: string;
  timeout_ms?: number;
  timeout_next?: string;
}
export interface ManifestScene {
  id: string;
  kind: SceneKind;
  /** How this scene's idea is shown (number_line, rounding_hill, base_ten_blocks, ...). */
  display_method?: string;
  /** Two or more methods shown in sequence inside one scene; each board step names its method. */
  display_methods?: string[];
  /** Which worked example this scene shows (top-level examples[]). */
  example_id?: string;
  /** Which camera this scene is shot on. Mandatory in v3. */
  cam: Cam;
  cut?: ManifestCut;
  concept_id?: string;
  kb_ref?: string;
  mechanism?: string;
  noor_state?: string;
  line: string;
  /** Short explanation drawn under the scene. Never a copy of the spoken line. */
  caption_text?: string;
  /** Set false to keep the caption band quiet on a beat that already says its words on the page. */
  caption_band?: boolean;
  text_span?: { book_id: string; page: number; start: number; end: number };
  hl_words?: { word: string; t_start_ms: number; t_end_ms: number }[];
  audio: string;
  duration_ms: number;
  t_start_ms?: number;
  t_end_ms?: number;
  /** Not in the spec example: lets a scene outside `sequence` (react, reexplain) name where it goes next. */
  next?: string;
  visual: { kind: 'clip' | 'still' | 'pose' | 'board'; src?: string; poster?: string; pose?: string; motion?: string; camera?: string; primary_mover?: string };
  /** board_cam only: what the app draws, step by step. */
  board?: BoardSpec;
  objects?: ManifestObject[];
  overlays?: ManifestOverlay[];
  expect: ManifestExpect | null;
  links: { lesson_id: string; scene_id: string } | null;
  verify?: { face_match?: boolean; objects_present?: string[]; difference_test?: boolean; checked_by?: string; checked_at?: string };
}
export interface ManifestPart { id: string; title: string; scene_ids: string[] }
export interface LessonManifest {
  schema_version: number | string;
  lesson_id: string;
  mode?: 'reel';
  subject: 'math' | 'arabic' | 'french' | 'science' | 'english';
  grade?: number;
  language: string;
  title: string;
  book?: { id: string; page: number };
  character_ref?: string;
  voice?: { engine: string; voice: string; instructions?: string };
  method?: string;
  examples?: { id: string; label: string }[];
  /** Label table the board steps key into (text_key, from_key, to_key). */
  strings?: Record<string, string>;
  duration_target_s?: number;
  sequence: string[];
  parts: ManifestPart[];
  scenes: ManifestScene[];
}

import { BOARD_PLATES, SAFE_ZONE } from './boardPlates';

const ACTIONS: OverlayAction[] = ['show', 'hide', 'count', 'highlight', 'pulse'];
const BOARD_OPS: BoardOp[] = ['title', 'number', 'blocks', 'ghost', 'line', 'marker', 'arrow', 'chip', 'rule', 'pulse', 'erase', 'hold', 'draw', 'mark', 'move', 'item', 'caption_card'];
const CAMS: Cam[] = ['noor_cam', 'board_cam'];

export function sceneProblems(s: ManifestScene): string[] {
  const out: string[] = [];
  if (!s.audio || !(s.duration_ms > 0)) out.push('audio or duration_ms missing');
  // 11: every scene has a cam.
  if (!s.cam || !CAMS.includes(s.cam)) out.push('cam missing or unknown');
  if (!s.visual) out.push('visual missing');
  else if (s.cam === 'board_cam') {
    // 12: the board is drawn by the app: steps inside the scene, no image source.
    if (s.visual.kind !== 'board') out.push('board_cam visual.kind is not board');
    if (s.visual.src) out.push('board_cam names an image src');
    // 16: a board scene names the painted plate it draws on, and it is the plate that template uses.
    const plate = s.board?.plate;
    if (!plate) out.push('board_cam has no plate');
    else {
      if (!/^board\/[a-z0-9_-]+\.png$/.test(plate)) out.push(`plate ${plate} is not a board/*.png path`);
      const known = s.board?.template ? BOARD_PLATES[s.board.template] : undefined;
      if (known && known !== plate) out.push(`plate ${plate} is not the plate for template ${s.board?.template} (${known})`);
      if (!known && s.board?.template) out.push(`template ${s.board.template} has no painted plate`);
    }
    if (!s.board?.steps?.length) out.push('board_cam has no board.steps');
    else {
      for (const st of s.board.steps) {
        if (!(st.t_ms >= 0) || st.t_ms >= s.duration_ms) out.push(`board step ${st.op} at ${st.t_ms}ms is outside the scene`);
        if (!BOARD_OPS.includes(st.op)) out.push(`unknown board op ${st.op}`);
      }
    }
  } else if (s.cam === 'noor_cam') {
    // 13: a pose from the shared bank, or a clip.
    const pose = s.visual.pose;
    if (s.visual.kind === 'pose' && (!pose || !(POSE_BANK as readonly string[]).includes(pose))) out.push(`pose ${pose ?? '(none)'} is not in the pose bank`);
    if (s.visual.kind === 'board') out.push('noor_cam cannot be the board');
    if (!s.visual.src && s.visual.kind !== 'pose' && s.visual.kind !== 'board') out.push('noor_cam has neither a pose nor a source');
  }
  if (s.verify?.face_match === false) out.push('face_match is false');
  const ids = new Set((s.objects || []).map((o) => o.id));
  const present = new Set(s.verify?.objects_present || []);
  for (const id of ids) if (!present.has(id)) out.push(`object ${id} not verified present`);
  for (const o of s.overlays || []) {
    if (!ids.has(o.object)) out.push(`overlay names unknown object ${o.object}`);
    if (!ACTIONS.includes(o.action)) out.push(`unknown action ${o.action}`);
    // 17: a drawn overlay sits inside the safe zone, clear of the title and caption bands.
    if (o.rect) {
      const r = o.rect;
      const inside = r.x >= SAFE_ZONE.x && r.y >= SAFE_ZONE.y && r.x + r.w <= SAFE_ZONE.x + SAFE_ZONE.w && r.y + r.h <= SAFE_ZONE.y + SAFE_ZONE.h;
      if (!(r.w > 0) || !(r.h > 0)) out.push(`overlay ${o.object} has an empty rect`);
      else if (!inside) out.push(`overlay ${o.object} at ${r.x},${r.y} ${r.w}x${r.h} leaves the safe zone`);
    }
  }
  if (s.kind === 'ask') {
    const e = s.expect;
    // 15: a board tap only exists on the board.
    if (e?.surface === 'board_tap' && s.cam !== 'board_cam') out.push('board_tap surface on a noor_cam ask');
    if (!e || !e.choices?.length) out.push('ask has no choices');
    else {
      if (!e.choices.some((c) => c.correct && c.next)) out.push('ask has no correct branch');
      if (!e.choices.some((c) => !c.correct && c.next)) out.push('ask has no wrong branch');
      if (!e.retry_next) out.push('ask has no gentle retry');
    }
  }
  return out;
}

/** A lesson ships whole or not at all: any invalid scene, dangling target, or missing required kind rejects it. */
export function manifestProblems(m: LessonManifest): string[] {
  const sv = Number(m.schema_version);
  // 3.2 makes the plate mandatory on every board scene. Older manifests are refused loudly rather than
  // loaded with a fallback surface, because that is how three boards shipped empty.
  if (sv !== 3.2) return [`unsupported schema_version ${m.schema_version}: board scenes must name a painted plate (schema 3.2)`];
  const out: string[] = [];
  const byId = new Map(m.scenes.map((s) => [s.id, s]));
  for (const s of m.scenes) for (const p of sceneProblems(s)) out.push(`${s.id}: ${p}`);
  for (const id of m.sequence) if (!byId.has(id)) out.push(`sequence: unknown scene ${id}`);
  const targets = (s: ManifestScene) => [s.next, s.expect?.retry_next, s.expect?.timeout_next, ...(s.expect?.choices.map((c) => c.next) ?? [])];
  for (const s of m.scenes) for (const t of targets(s)) if (t && !byId.has(t)) out.push(`${s.id}: target ${t} does not exist`);
  for (const p of m.parts) {
    const inPart = new Set(p.scene_ids);
    for (const id of p.scene_ids) {
      const s = byId.get(id);
      if (!s) { out.push(`part ${p.id}: unknown scene ${id}`); continue; }
      for (const t of targets(s)) if (t && !inPart.has(t)) out.push(`part ${p.id}: ${id} branches to ${t} outside the part`);
    }
  }
  if (m.mode !== 'reel') {
    const seq = m.sequence.map((id) => byId.get(id)).filter(Boolean) as ManifestScene[];
    if (!seq.some((s) => s.kind === 'ask')) out.push('lesson has no ask in sequence');
    if (!m.scenes.some((s) => s.kind === 'reexplain')) out.push('lesson has no reexplain');
    if (!seq.some((s) => s.kind === 'recall')) out.push('lesson has no recall in sequence');
    // 11: a full lesson uses both cameras.
    if (!seq.some((s) => s.cam === 'noor_cam')) out.push('lesson has no noor_cam scene');
    if (!seq.some((s) => s.cam === 'board_cam')) out.push('lesson has no board_cam scene');
    // 14: never three of the same camera in a row on the main path.
    let run = 1;
    for (let i = 1; i < seq.length; i += 1) {
      run = seq[i].cam === seq[i - 1].cam ? run + 1 : 1;
      if (run > 2) { out.push(`three ${seq[i].cam} scenes in a row at ${seq[i].id}`); break; }
    }
  }
  return out;
}
