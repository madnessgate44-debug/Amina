// src/services/__tests__/guillemets.test.ts

import assert from "node:assert/strict";
import { wrapGuillemets } from "../../utils/guillemets";

// 1. Plain Latin title
assert.equal(wrapGuillemets("Introduction to TypeScript"), "«Introduction to TypeScript»");

// 2. Plain Arabic title
assert.equal(wrapGuillemets("مقدمة في البرمجة"), "«مقدمة في البرمجة»");

// 3. Arabic title that already has «…» inside
assert.equal(wrapGuillemets("درس «القواعد الأساسية»"), "درس «القواعد الأساسية»");

// 4. Title with only the closing »
assert.equal(wrapGuillemets("Chapter One »"), "Chapter One »");

// 5. Title with straight quotes
assert.equal(wrapGuillemets('Using "strict" mode'), 'Using "strict" mode');

// 6. Empty and whitespace-only
assert.equal(wrapGuillemets(""), "");
assert.equal(wrapGuillemets("   \t\n  "), "");

console.log("All guillemets tests passed.");
