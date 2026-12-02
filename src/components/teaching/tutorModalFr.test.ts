import assert from "node:assert/strict";
import { TUTOR_MODAL_FR, conceptProgressFr } from "./tutorModalFr";

const EXPECTED_ENGLISH: Record<keyof typeof TUTOR_MODAL_FR, string> = {
  officialBook: "Official Ministry Book",
  handsFreeStart: "Start hands-free conversation",
  handsFreeStop: "Turn off hands-free conversation",
  handsFreeLabel: "Hands-free",
  offlineTeacher: "🎒 Offline teacher",
  offlineTitle:
    "Miss Noor is teaching from the saved lessons because the live model is unavailable.",
  pauseSave: "Pause and Save",
  close: "Close",
  nowTeachMe: "Now you teach me!",
  showVisual: "Show Visual",
  you: "You",
  yourTutor: "Your Tutor",
  sessionSaved: "Session paused and saved! You can pick it up anytime tomorrow.",
  placeholderTeach: "Type your explanation or use the microphone...",
  placeholderAnswer: "Type your answer or question for the tutor...",
  send: "Send",
};

const FORBIDDEN_ENGLISH_WORDS = [
  "the ",
  "Your ",
  "Type ",
  "Start ",
  "Turn ",
  "Show ",
  "Pause ",
  "Close",
  "Send",
  "Official",
];

const expectedKeys = Object.keys(EXPECTED_ENGLISH) as Array<
  keyof typeof TUTOR_MODAL_FR
>;

assert.deepEqual(
  Object.keys(TUTOR_MODAL_FR).sort(),
  [...expectedKeys].sort(),
  "TUTOR_MODAL_FR must have the exact expected keys",
);

for (const key of expectedKeys) {
  const value = TUTOR_MODAL_FR[key];
  assert.equal(typeof value, "string", `${key} must be a string`);
  assert.ok(value.trim().length > 0, `${key} must be a non-empty string`);
  assert.notEqual(
    value,
    EXPECTED_ENGLISH[key],
    `${key} must not equal its English text`,
  );

  for (const forbidden of FORBIDDEN_ENGLISH_WORDS) {
    assert.ok(
      !value.includes(forbidden),
      `${key} value "${value}" must not contain "${forbidden}"`,
    );
  }
}

assert.equal(conceptProgressFr(2, 5), "Notion 2 sur 5");

const progressSample = conceptProgressFr(1, 3);
for (const forbidden of FORBIDDEN_ENGLISH_WORDS) {
  assert.ok(
    !progressSample.includes(forbidden),
    `conceptProgressFr output "${progressSample}" must not contain "${forbidden}"`,
  );
}

