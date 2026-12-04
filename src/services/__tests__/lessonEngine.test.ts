import assert from 'node:assert/strict';
import { advance, answer, graphProblems, matchSpoken, start, type LessonGraph } from '../../lessons/lessonEngine';

const g: LessonGraph = {
  sequence: ['a', 'b', 'q', 'praise', 'reexplain', 'c'],
  scenes: {
    a: { id: 'a', kind: 'scene' },
    b: { id: 'b', kind: 'scene' },
    q: { id: 'q', kind: 'question', choices: [{ id: '1', correct: true }, { id: '2', correct: false }], onCorrect: 'praise', onRetry: 'b', onWrong: 'reexplain', maxRetries: 1 },
    praise: { id: 'praise', kind: 'scene', next: 'c' },
    reexplain: { id: 'reexplain', kind: 'scene', next: 'c' },
    c: { id: 'c', kind: 'scene' },
  },
  parts: { second: ['b', 'q', 'praise', 'c'] },
};

let c = start(g);
c = advance(advance(c));
assert.equal(c.current, 'q');
assert.equal(advance(c).current, 'q', 'a question waits');
let r = answer(c, '1');
assert.equal(r.result, 'correct'); assert.equal(r.cursor.current, 'praise');
c = advance(r.cursor); assert.equal(c.current, 'c');
assert.equal(advance(c).done, true);

// wrong once = gentle retry (back to b), wrong twice = re-explain
r = answer(advance(advance(start(g))), '2');
assert.equal(r.result, 'retry'); assert.equal(r.cursor.current, 'b');
c = advance(r.cursor); assert.equal(c.current, 'q');
r = answer(c, '2');
assert.equal(r.result, 'wrong'); assert.equal(r.cursor.current, 'reexplain');
assert.equal(advance(r.cursor).current, 'c');

// partial selection: only that part plays; a jump outside it ends the run
c = start(g, 'second');
assert.equal(c.current, 'b');
r = answer(advance(c), '2');
assert.equal(r.result, 'retry'); assert.equal(r.cursor.current, 'b');
r = answer(advance(r.cursor), '2');
assert.equal(r.result, 'wrong'); assert.equal(r.cursor.done, true, 'reexplain is outside the part');
assert.throws(() => start(g, 'nope'));
// self-contained parts: the test graph's part leaves itself via reexplain
assert.ok(graphProblems(g).some((p) => p.includes('outside the part')));
const g2: LessonGraph = { ...g, parts: { second: ['b', 'q', 'praise', 'reexplain', 'c'] } };
assert.deepEqual(graphProblems(g2), []);

// voice answers: Egyptian phrases and numerals as words, ambiguity falls back to tap
const qs = [
  { id: '1', correct: true, phrases: ['خمسين', '٥٠', 'الاولي'] },
  { id: '2', correct: false, phrases: ['اربعين', '40'] },
];
assert.equal(matchSpoken('يعني خَمْسِين يا نور', qs), '1');
assert.equal(matchSpoken('٤٠', qs), '2');
assert.equal(matchSpoken('خمسين ولا اربعين', qs), null);
assert.equal(matchSpoken('مش عارفه', qs), null);
console.log('lessonEngine ok');
