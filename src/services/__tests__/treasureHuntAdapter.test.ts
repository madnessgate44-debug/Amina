import assert from 'node:assert/strict';
import { makeTreasureHuntReel } from '../reels/treasureHuntAdapter';

const sampleEntry = {
  unit: 2,
  lesson: 4,
  page: 18,
  pages: '18-19',
  titleFr: 'Le cycle de l’eau',
  titleAr: 'دورة الماء',
  subjectNameFr: 'Sciences',
  subjectNameAr: 'العلوم',
};

const ids = {
  conceptId: 'concept-water-cycle',
  lessonId: 'lesson-u2-l4',
  subjectId: 'subj-science',
};

// French output check
const frReel = makeTreasureHuntReel(sampleEntry, 'fr', ids);
assert.equal(frReel.kind, 'treasure_hunt');
assert.equal(frReel.originTag, 'demo');
assert.equal(frReel.language, 'fr');
assert.equal(frReel.subjectName, 'Sciences');
assert.equal(frReel.lessonTitle, 'Le cycle de l’eau');
assert.equal(frReel.sourceLabel, 'Sciences p. 18-19');
assert.equal(frReel.conceptId, ids.conceptId);
assert.equal(frReel.lessonId, ids.lessonId);
assert.equal(frReel.subjectId, ids.subjectId);
assert.ok(frReel.hunt);
assert.equal(frReel.hunt.page, 18);
assert.equal(frReel.hunt.pages, '18-19');
assert.ok(frReel.hunt.instruction.length > 0);
assert.ok(frReel.hunt.hint.length > 0);
assert.ok(frReel.hunt.pageLabel.length > 0);
assert.ok(frReel.hunt.doneLabel.length > 0);
assert.ok(frReel.hunt.hintLabel.length > 0);
assert.ok(!/caméra|camera|ia\b|intelligence artificielle/i.test(JSON.stringify(frReel)));

// Arabic output check without optional `pages`
const arEntrySinglePage = {
  unit: 1,
  lesson: 2,
  page: 9,
  titleFr: 'Les nombres entiers',
  titleAr: 'الأعداد الصحيحة',
  subjectNameFr: 'Mathématiques',
  subjectNameAr: 'الرياضيات',
};

const arReel = makeTreasureHuntReel(arEntrySinglePage, 'ar', ids);
assert.equal(arReel.kind, 'treasure_hunt');
assert.equal(arReel.originTag, 'demo');
assert.equal(arReel.language, 'ar');
assert.equal(arReel.subjectName, 'الرياضيات');
assert.equal(arReel.lessonTitle, 'الأعداد الصحيحة');
assert.equal(arReel.sourceLabel, 'الرياضيات ص. 9');
assert.ok(arReel.hunt);
assert.equal(arReel.hunt.page, 9);
assert.equal(arReel.hunt.pages, undefined);
assert.ok(arReel.hunt.instruction.length > 0);
assert.ok(arReel.hunt.hint.length > 0);
assert.ok(arReel.hunt.pageLabel.length > 0);
assert.ok(arReel.hunt.doneLabel.length > 0);
assert.ok(arReel.hunt.hintLabel.length > 0);
assert.ok(!/كاميرا|camera|ذكاء اصطناعي|\bai\b/i.test(JSON.stringify(arReel)));

console.log('treasureHuntAdapter tests passed');
