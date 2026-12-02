// src/services/__tests__/trimAtWord.test.ts

import assert from "node:assert/strict";
import { trimAtWord } from "../../utils/trimAtWord";

// 1. Short text unchanged
assert.equal(trimAtWord("Bonjour le monde", 50), "Bonjour le monde");

// 2. Long French sentence cut at word boundary and trailing punctuation stripped
assert.equal(
  trimAtWord("La bibliothèque municipale, ouverte toute la journée, propose des livres.", 35),
  "La bibliothèque municipale…"
);

// 3. Arabic sentence cut at word boundary
assert.equal(
  trimAtWord("الذكاء الاصطناعي يساعد المطورين على كتابة شيفرة برمجية واضحة وسريعة", 32),
  "الذكاء الاصطناعي يساعد المطورين…"
);

// 4. Newline and whitespace collapse
assert.equal(
  trimAtWord("  Première\n\nligne   avec\t\tdes\r\nespaces  ", 100),
  "Première ligne avec des espaces"
);
assert.equal(
  trimAtWord("Ligne un\nLigne deux\nLigne trois", 15),
  "Ligne un Ligne…"
);

// 5. No-space long token cuts at max
assert.equal(
  trimAtWord("supercalifragilisticexpialidocious", 10),
  "supercalif…"
);

// 6. Exact length boundary returns unchanged
assert.equal(trimAtWord("Exact length", 12), "Exact length");

console.log("All trimAtWord tests passed.");
