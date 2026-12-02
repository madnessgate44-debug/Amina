import assert from "node:assert/strict";
import {
  FOCUS_BOTTOM_INSET_PX,
  FOCUS_TOP_INSET_PX,
  focusScrollDelta,
} from "../focusClearance";

const container = { top: 0, bottom: 800 };
// Default inset area: top = 56, bottom = 704 (available height = 648)

// Fits completely inside inset area
assert.equal(focusScrollDelta(container, { top: 100, bottom: 200 }), 0);

// Below the inset area (covered by bottom nav / inset) -> positive delta
assert.equal(focusScrollDelta(container, { top: 650, bottom: 740 }), 36);

// Above the inset area (covered by top inset) -> negative delta
assert.equal(focusScrollDelta(container, { top: 20, bottom: 120 }), -36);

// Exactly on the inset edges -> 0
assert.equal(
  focusScrollDelta(container, {
    top: container.top + FOCUS_TOP_INSET_PX,
    bottom: container.bottom - FOCUS_BOTTOM_INSET_PX,
  }),
  0
);

// Target taller than available inset area -> align top to areaTop
assert.equal(focusScrollDelta(container, { top: 80, bottom: 900 }), 24);
assert.equal(focusScrollDelta(container, { top: 20, bottom: 900 }), -36);

// NaN / non-finite inputs -> 0
assert.equal(focusScrollDelta({ top: Number.NaN, bottom: 800 }, { top: 100, bottom: 200 }), 0);
assert.equal(focusScrollDelta(container, { top: 100, bottom: Number.NaN }), 0);
assert.equal(focusScrollDelta(container, { top: 100, bottom: 200 }, Number.NaN, 96), 0);
assert.equal(focusScrollDelta(container, { top: 100, bottom: 200 }, 56, Number.POSITIVE_INFINITY), 0);

// Custom insets
assert.equal(focusScrollDelta(container, { top: 620, bottom: 680 }, 40, 150), 30);
assert.equal(focusScrollDelta(container, { top: 25, bottom: 90 }, 40, 150), -15);

console.log("All focusClearance tests passed.");
