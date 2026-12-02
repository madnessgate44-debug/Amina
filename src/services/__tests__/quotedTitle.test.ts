import assert from "node:assert/strict";
import { quotedLessonTitleFr } from "../teacher/quotedTitle.js";

// 1. Latin title
assert.equal(
  quotedLessonTitleFr("Introduction aux fractions"),
  "\u00AB\u00A0Introduction aux fractions\u00A0\u00BB"
);

// 2. Arabic title
assert.equal(quotedLessonTitleFr("مقدمة في الكسور"), "cette leçon");

// 3. Mixed Latin and Arabic
assert.equal(quotedLessonTitleFr("Les verbes الأفعال"), "cette leçon");

// 4. Nested guillemets / existing guillemets stripped
assert.equal(
  quotedLessonTitleFr("«\u00A0«Chapitre 1»\u00A0»"),
  "\u00AB\u00A0Chapitre 1\u00A0\u00BB"
);

// 5. Empty string
assert.equal(quotedLessonTitleFr(""), "cette leçon");

// 6. Whitespace only (including guillemets-only whitespace)
assert.equal(quotedLessonTitleFr("   \t\n  "), "cette leçon");
assert.equal(quotedLessonTitleFr("«   »"), "cette leçon");
