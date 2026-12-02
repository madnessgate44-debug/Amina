import assert from "node:assert/strict";
import { lessonCountLabel } from "./lessonCountLabel";

// French (fr)
assert.equal(lessonCountLabel(0, "fr"), "0 leçon");
assert.equal(lessonCountLabel(1, "fr"), "1 leçon");
assert.equal(lessonCountLabel(2, "fr"), "2 leçons");
assert.equal(lessonCountLabel(17, "fr"), "17 leçons");
assert.equal(lessonCountLabel(1.9, "fr"), "1 leçon");
assert.equal(lessonCountLabel(-3, "fr"), "0 leçon");
assert.equal(lessonCountLabel(Number.NaN, "fr"), "0 leçon");
assert.equal(lessonCountLabel(Number.POSITIVE_INFINITY, "fr"), "0 leçon");
assert.equal(lessonCountLabel(Number.NEGATIVE_INFINITY, "fr"), "0 leçon");
assert.equal(lessonCountLabel(1200, "fr"), "1200 leçons");

// English (en)
assert.equal(lessonCountLabel(0, "en"), "0 lessons");
assert.equal(lessonCountLabel(1, "en"), "1 lesson");
assert.equal(lessonCountLabel(2, "en"), "2 lessons");
assert.equal(lessonCountLabel(1.9, "en"), "1 lesson");
assert.equal(lessonCountLabel(-3, "en"), "0 lessons");
assert.equal(lessonCountLabel(Number.NaN, "en"), "0 lessons");
assert.equal(lessonCountLabel(Number.POSITIVE_INFINITY, "en"), "0 lessons");

