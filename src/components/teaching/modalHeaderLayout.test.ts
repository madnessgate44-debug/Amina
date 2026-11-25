import assert from "node:assert/strict";
import {
  HEADER_CONTROLS,
  HEADER_ICON_BUTTON,
  HEADER_ROW,
  HEADER_TITLE_BLOCK,
  HEADER_TITLE_ROW,
  joinClasses,
} from "./modalHeaderLayout";

const constants: Record<string, string> = {
  HEADER_ROW,
  HEADER_TITLE_BLOCK,
  HEADER_TITLE_ROW,
  HEADER_CONTROLS,
  HEADER_ICON_BUTTON,
};

for (const [name, value] of Object.entries(constants)) {
  assert.equal(typeof value, "string", `${name} must be a string`);
  assert.ok(value.trim().length > 0, `${name} must be non-empty`);
  assert.equal(value, value.trim(), `${name} must not have leading/trailing spaces`);
  assert.ok(!value.includes("  "), `${name} must not contain double spaces`);

  const tokens = value.split(" ");
  const uniqueTokens = new Set(tokens);
  assert.equal(
    uniqueTokens.size,
    tokens.length,
    `${name} must not contain duplicate tokens: ${value}`,
  );
}

assert.ok(
  HEADER_ICON_BUTTON.split(" ").includes("min-w-11"),
  "HEADER_ICON_BUTTON must include min-w-11",
);
assert.ok(
  HEADER_ICON_BUTTON.split(" ").includes("min-h-11"),
  "HEADER_ICON_BUTTON must include min-h-11",
);

assert.ok(
  HEADER_CONTROLS.split(" ").includes("shrink-0"),
  "HEADER_CONTROLS must include shrink-0",
);
assert.ok(
  HEADER_CONTROLS.split(" ").includes("flex-wrap"),
  "HEADER_CONTROLS must include flex-wrap",
);

assert.ok(
  HEADER_ROW.split(" ").includes("flex-col"),
  "HEADER_ROW must include flex-col",
);
assert.ok(
  HEADER_ROW.split(" ").includes("sm:flex-row"),
  "HEADER_ROW must include sm:flex-row",
);

assert.equal(joinClasses("a b", false, "b c", null), "a b c");
assert.equal(joinClasses("  x   y  ", undefined, "y z  x"), "x y z");
assert.equal(joinClasses(false, null, undefined, "   "), "");

