/**
 * Lesson scene manifest, schema_version 1. The scenes agent owns this shape;
 * any change there bumps schema_version and this file follows it.
 * All paths are relative to the public/ root.
 */
export interface ManifestRect { x: number; y: number; w: number; h: number }
export interface ManifestObject { id: string; label?: string; count?: number }
export type OverlayAction = 'show' | 'hide' | 'count' | 'highlight' | 'pulse';
export interface ManifestOverlay {
  t_ms: number;
  action: OverlayAction;
  object: string;
  count?: number;
  to?: number;
  rect?: ManifestRect;
}
export interface ManifestScene {
  id: string;
  line: string;
  audio: string;
  duration_ms: number;
  visual: { kind: 'clip' | 'still'; src: string; poster?: string };
  objects: ManifestObject[];
  overlays: ManifestOverlay[];
  verify?: { face_match?: boolean; objects_present?: string[]; checked_by?: string; checked_at?: string };
}
export interface LessonManifest {
  schema_version: number;
  lesson_id: string;
  subject: 'math' | 'arabic' | 'french' | 'science' | 'english';
  grade?: number;
  language: string;
  title: string;
  book?: { id: string; page: number };
  character_ref?: string;
  voice?: { engine: string; voice: string; instructions?: string };
  scenes: ManifestScene[];
}

const ACTIONS: OverlayAction[] = ['show', 'hide', 'count', 'highlight', 'pulse'];

/** A scene ships only when face_match is true and every named object is present and used consistently. */
export function sceneProblems(s: ManifestScene): string[] {
  const out: string[] = [];
  if (!s.audio || !(s.duration_ms > 0)) out.push('audio or duration_ms missing');
  if (!s.visual || !s.visual.src || (s.visual.kind !== 'clip' && s.visual.kind !== 'still')) out.push('visual missing');
  if (s.verify?.face_match !== true) out.push('face_match is not true');
  const ids = new Set((s.objects || []).map((o) => o.id));
  const present = new Set(s.verify?.objects_present || []);
  for (const id of ids) if (!present.has(id)) out.push(`object ${id} not verified present`);
  for (const o of s.overlays || []) {
    if (!ids.has(o.object)) out.push(`overlay names unknown object ${o.object}`);
    if (!ACTIONS.includes(o.action)) out.push(`unknown action ${o.action}`);
  }
  return out;
}

export function validateManifest(m: LessonManifest): { ok: LessonManifest; skipped: { id: string; problems: string[] }[] } {
  if (m.schema_version !== 1) throw new Error(`Unsupported manifest schema_version ${m.schema_version}`);
  const skipped: { id: string; problems: string[] }[] = [];
  const scenes = m.scenes.filter((s) => {
    const p = sceneProblems(s);
    if (p.length) skipped.push({ id: s.id, problems: p });
    return p.length === 0;
  });
  return { ok: { ...m, scenes }, skipped };
}
