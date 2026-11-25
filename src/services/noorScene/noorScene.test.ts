import assert from 'node:assert/strict';
import { parseScene, checkRelations } from './noorScene';
import { stateAt, ap } from './sceneEngine';
const good = { objects: [
  { id: 'h', kind: 'bone', x: 20, y: 10, x2: 20, y2: 40 }, { id: 'r', kind: 'bone', x: 99, y: 99, x2: 50, y2: 40, pin: 'h', pinT: 1 },
  { id: 'a', kind: 'muscle', from: 'h', fromT: 0.5, to: 'r', toT: 0.2, side: 1, label: 'fléchisseur' }, { id: 'b', kind: 'muscle', from: 'h', fromT: 0.5, to: 'r', toT: 0.2, side: -1, label: 'extenseur' },
  { id: 't', kind: 'text', x: 10, y: 5, label: 'extenseur' }],
  steps: [{ line: 1, actions: [] }, { line: 2, actions: [{ do: 'contract', ids: ['a'], amount: 1 }, { do: 'bend', ids: ['r'], angle: -40 }] }, { line: 3, actions: [{ do: 'contract', ids: ['a'], amount: 0 }, { do: 'contract', ids: ['b'], amount: 1 }, { do: 'bend', ids: ['r'], angle: 80 }] }] };
const p = parseScene(JSON.stringify(good), 3);
assert.ok(p.ok);
if (p.ok) {
  const r = p.scene.objects.find((o) => o.id === 'r')!;
  assert.deepEqual([r.x, r.y], [20, 40]); // snapped to the parent's end: no detached joint
  assert.ok(p.dropped.some((d) => d.includes('duplicate-label')));
  assert.deepEqual(checkRelations(p.scene), []);
  // the forearm end really moves when bent, and its start stays on the joint
  const s0 = stateAt(p.scene, 1, 0), s1 = stateAt(p.scene, 1, 1);
  const st = ap(s1.r.w, r.x, r.y); assert.ok(Math.hypot(st[0] - 20, st[1] - 40) < 1e-6);
  const e0 = ap(s0.r.w, r.x2!, r.y2!), e1 = ap(s1.r.w, r.x2!, r.y2!); assert.ok(Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) > 5);
  // contradictions are caught
  const bad = JSON.parse(JSON.stringify(good)); bad.steps[1].actions = [{ do: 'contract', ids: ['a'], amount: 1 }];
  const pb = parseScene(JSON.stringify(bad), 3); assert.ok(pb.ok); if (pb.ok) assert.ok(checkRelations(pb.scene).some((x) => x.includes('nothing-moves')));
  const bad2 = JSON.parse(JSON.stringify(good)); bad2.steps[2].actions = [{ do: 'contract', ids: ['b'], amount: 1 }, { do: 'bend', ids: ['r'], angle: -80 }];
  const p2 = parseScene(JSON.stringify(bad2), 3); assert.ok(p2.ok); if (p2.ok) assert.ok(checkRelations(p2.scene).length > 0);
}
assert.equal(parseScene('nope', 1).ok, false);
console.log('noorScene ok');

// v52 regression: hand-authored arm fixture (renderer fixture, NOT model output) parses clean, relations hold,
// and a bend about the pinned elbow keeps the child's start on the parent's end.
import fs from 'node:fs';
{
  const raw = fs.readFileSync(new URL('../../../public/dev-fixtures/arm-handauthored-newformat.json', import.meta.url), 'utf8');
  const q = parseScene(raw, 4);
  assert.ok(q.ok);
  if (q.ok) {
    assert.deepEqual(checkRelations(q.scene), []);
    const st = stateAt(q.scene, 1, 1);
    const hum = q.scene.objects.find((o) => o.id === 'hum')!, rad = q.scene.objects.find((o) => o.id === 'rad')!;
    const [ex, ey] = ap(st['hum'].w, hum.x2!, hum.y2!), [sx, sy] = ap(st['rad'].w, rad.x, rad.y);
    assert.ok(Math.hypot(ex - sx, ey - sy) < 1e-6);
    const [bx, by] = ap(st['rad'].w, rad.x2!, rad.y2!);
    assert.notDeepEqual([Math.round(bx), Math.round(by)], [rad.x2, rad.y2]); // the forearm actually moved
  }
}
