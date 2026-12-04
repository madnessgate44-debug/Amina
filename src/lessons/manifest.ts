/**
 * Lesson scene manifest, schema_version 2. The spec lives in
 * docs/LESSON_SCENE_MANIFEST.md and the scenes agent owns it: any change there
 * bumps schema_version and this file follows. All paths are relative to public/.
 */
export interface ManifestRect { x: number; y: number; w: number; h: number }
export interface ManifestObject { id: string; label?: string; count?: number; arrangement?: string }
export type OverlayAction = 'show' | 'hide' | 'count' | 'highlight' | 'pulse';
export interface ManifestOverlay { t_ms: number; action: OverlayAction; object: string; count?: number; to?: number; rect?: ManifestRect }
export type SceneKind = 'hook' | 'explain' | 'ask' | 'react' | 'reexplain' | 'praise' | 'recall' | 'practice' | 'close';

export interface ManifestChoice { id: string; label: string; correct: boolean; accept_phrases?: string[]; next?: string }
export interface ManifestExpect {
  mode: 'tap' | 'voice' | 'tap_or_voice';
  prompt_overlay?: string;
  choices: ManifestChoice[];
  retry_next?: string;
  timeout_ms?: number;
  timeout_next?: string;
}
export interface ManifestScene {
  id: string;
  kind: SceneKind;
  concept_id?: string;
  kb_ref?: string;
  mechanism?: string;
  noor_state?: string;
  line: string;
  text_span?: { book_id: string; page: number; start: number; end: number };
  hl_words?: { word: string; t_start_ms: number; t_end_ms: number }[];
  audio: string;
  duration_ms: number;
  /** Not in the spec example: lets a scene outside `sequence` (react, reexplain) name where it goes next. */
  next?: string;
  visual: { kind: 'clip' | 'still'; src: string; poster?: string; camera?: string; primary_mover?: string };
  objects: ManifestObject[];
  overlays: ManifestOverlay[];
  expect: ManifestExpect | null;
  links: { lesson_id: string; scene_id: string } | null;
  verify?: { face_match?: boolean; objects_present?: string[]; difference_test?: boolean; checked_by?: string; checked_at?: string };
}
export interface ManifestPart { id: string; title: string; scene_ids: string[] }
export interface LessonManifest {
  schema_version: number;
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
  duration_target_s?: number;
  sequence: string[];
  parts: ManifestPart[];
  scenes: ManifestScene[];
}

const ACTIONS: OverlayAction[] = ['show', 'hide', 'count', 'highlight', 'pulse'];

export function sceneProblems(s: ManifestScene): string[] {
  const out: string[] = [];
  if (!s.audio || !(s.duration_ms > 0)) out.push('audio or duration_ms missing');
  if (!s.visual || !s.visual.src || (s.visual.kind !== 'clip' && s.visual.kind !== 'still')) out.push('visual missing');
  if (s.verify?.face_match !== true) out.push('face_match is not true');
  if (s.verify?.difference_test !== true) out.push('difference_test is not true');
  const ids = new Set((s.objects || []).map((o) => o.id));
  const present = new Set(s.verify?.objects_present || []);
  for (const id of ids) if (!present.has(id)) out.push(`object ${id} not verified present`);
  for (const o of s.overlays || []) {
    if (!ids.has(o.object)) out.push(`overlay names unknown object ${o.object}`);
    if (!ACTIONS.includes(o.action)) out.push(`unknown action ${o.action}`);
  }
  if (s.kind === 'ask') {
    const e = s.expect;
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
  if (m.schema_version !== 2) return [`unsupported schema_version ${m.schema_version}`];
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
  }
  return out;
}
