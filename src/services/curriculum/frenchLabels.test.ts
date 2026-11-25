import assert from "node:assert/strict";
import { UNIT_NAME_FR, unitNameForLanguage, bookLabelFr } from "./frenchLabels.js";

const EXPECTED_KEYS: readonly string[] = [
  "Unit 1: Discovering Identity & Heritage",
  "Unit 2: Relationships with Others",
  "Unit 3: Habits & Inspirations",
  "Unit 1: Decimals Place Value & Operations",
  "Unit 2: Relations Between Numbers",
  "Unit 3: Multiplication with Whole Numbers",
  "Unit 6: Numerical Expressions & Patterns",
  "Unit 1: Energy & Relationships in Living Systems",
  "Unit 1: Welcome & Introductions",
  "Unit 2: In My Classroom & School",
  "Unit 3: My Activities & Schedule",
  "Unit 1: Decimals Place Value & Calculation",
  "Unit 2: Fractions & Arithmetic Operations",
  "Unit 5: Multiplication & Division with Decimals",
  "Unit 1: Food, Nature, and Culture",
  "Unit 2: My Healthy Body",
  "Unit 3: When Nature Changes",
  "Unit 4: My Community",
  "Unit 5: Our World, Our Resources",
  "Unit 6: The Talking Earth",
  "Unit 1: Our Nile is a trust",
  "Unit 2: The art of communication",
  "Unit 3: The beauty of difference",
  "Unit 1: Decimal place value and calculation",
  "Unit 2: Relationships between numbers",
  "Unit 3: Multiplication with whole numbers",
  "Unit 4: Division with whole numbers",
  "Unit 5: Multiplication and division with decimals",
  "Unit 6: Numerical expressions and patterns",
  "Chapter 1",
  "Chapter 2",
  "Chapter 3",
  "Chapter 4",
  "Chapter 5",
  "Chapter 6",
  "Chapter 7",
  "Chapter 8",
  "Chapter 9",
  "Unit 1: Energy Relationships in Ecosystems",
  "Unit 2: Matter & Particles in Our World",
  "Unit 1: Natural Features of Egypt",
  "Unit 2: Resources & Development in Egypt",
  "Unit 1: Egypt — A Distinct Location and Varied Nature",
  "Unit 2: Ancient Egyptian Civilisation",
  "Unit 3: The Treasures of Egypt",
  "Unit 1: Library and Information Skills",
  "Unit 1: Sustainable Farming",
  "Unit 2: Food Industries",
  "Unit 3: Dairy",
  "Unit 1: Challenge and Willpower",
  "Unit 2: With My Own Hands I Make a Difference",
  "Unit 1: We Plant Our Food",
  "Unit 4: Looking After Our World",
  "Unit 1: The Role of ICT in Our Lives",
  "Unit 2: Digital Security & Safety Precautions",
  "Unit 1: Faith and Peace",
  "Unit 2: The Qur’an, the Last of the Revealed Books",
  "Unit 3: Religion and Humility",
  "Theme 1: Discovering Identity — Aqeedah",
  "Theme 1: Worship — Prayer & Purification",
  "Unit 1: Obedience and Blessing",
  "Unit 2: Prayer and the Will of God",
  "Unit 3: Humility and Repentance",
  "Unit 1: Naskh & Ruqaa Calligraphy Aesthetics",
];

// 1. UNIT_NAME_FR key set and value invariants
const actualKeys = Object.keys(UNIT_NAME_FR);
assert.equal(actualKeys.length, EXPECTED_KEYS.length);
assert.deepEqual([...actualKeys].sort(), [...EXPECTED_KEYS].sort());

for (const key of EXPECTED_KEYS) {
  assert.ok(Object.prototype.hasOwnProperty.call(UNIT_NAME_FR, key), `Missing key: ${key}`);
  const val = UNIT_NAME_FR[key];
  assert.ok(typeof val === "string" && val.trim().length > 0, `Empty value for key: ${key}`);
  assert.notEqual(val, key, `Value equals key for: ${key}`);
  assert.ok(!val.includes(" and "), `Value contains " and " for ${key}: ${val}`);
  assert.ok(!val.includes("Unit "), `Value contains "Unit " for ${key}: ${val}`);
  assert.ok(!val.includes("The "), `Value contains "The " for ${key}: ${val}`);
}

// 2. bookLabelFr assertions
const arabicBookLabel = bookLabelFr("Arabic Ministry Book pp. 6-11");
assert.ok(arabicBookLabel.startsWith("Manuel officiel d'arabe"), `Unexpected start: ${arabicBookLabel}`);
assert.ok(arabicBookLabel.endsWith("pp. 6-11"), `Unexpected end: ${arabicBookLabel}`);

const frenchBookPending = bookLabelFr("Ministry French Book pp. 26-30 (Pending Upload)");
assert.ok(frenchBookPending.includes("26-30"), `Missing page range 26-30: ${frenchBookPending}`);
assert.ok(frenchBookPending.endsWith(")"), `Expected trailing ')': ${frenchBookPending}`);
assert.ok(frenchBookPending.includes("(en attente de mise en ligne)"));

assert.equal(bookLabelFr("Unknown Book pp. 1-2"), "Unknown Book pp. 1-2");

// 3. unitNameForLanguage fallbacks for all three branches
assert.equal(
  unitNameForLanguage(
    { unitNameAr: "الوحدة الأولى", unitNameEn: "Unit 1: Discovering Identity & Heritage", unitNameFr: "Unité 1 personnalisée" },
    "ar"
  ),
  "الوحدة الأولى"
);

assert.equal(
  unitNameForLanguage(
    { unitNameAr: "الوحدة الأولى", unitNameEn: "Unit 1: Discovering Identity & Heritage", unitNameFr: "Unité 1 personnalisée" },
    "en"
  ),
  "Unit 1: Discovering Identity & Heritage"
);

// French branch: explicit unitNameFr when present and !== unitNameEn
assert.equal(
  unitNameForLanguage(
    { unitNameAr: "الوحدة الأولى", unitNameEn: "Unit 1: Discovering Identity & Heritage", unitNameFr: "Unité 1 personnalisée" },
    "fr"
  ),
  "Unité 1 personnalisée"
);

// French branch: fallback to UNIT_NAME_FR when unitNameFr is missing or equals unitNameEn
assert.equal(
  unitNameForLanguage(
    { unitNameAr: "الوحدة الأولى", unitNameEn: "Unit 1: Discovering Identity & Heritage", unitNameFr: "Unit 1: Discovering Identity & Heritage" },
    "fr"
  ),
  "Unité 1 : Découvrir son identité et son patrimoine"
);

assert.equal(
  unitNameForLanguage(
    { unitNameAr: "الوحدة الأولى", unitNameEn: "Unit 2: Relationships with Others" },
    "fr"
  ),
  "Unité 2 : Relations avec les autres"
);

// French branch: fallback to unitNameAr when not in UNIT_NAME_FR
assert.equal(
  unitNameForLanguage(
    { unitNameAr: "وحدة مخصصة", unitNameEn: "Custom Unmapped Unit" },
    "fr"
  ),
  "وحدة مخصصة"
);

// French branch: fallback to unitNameEn when unitNameAr is empty and not in UNIT_NAME_FR
assert.equal(
  unitNameForLanguage(
    { unitNameAr: "", unitNameEn: "Custom Unmapped Unit" },
    "fr"
  ),
  "Custom Unmapped Unit"
);

