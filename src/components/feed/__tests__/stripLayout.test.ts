import assert from 'node:assert/strict';
import {
  STAGE_CONTENT_CLASSES,
  STAGE_RAIL_CLASSES,
  STAGE_ROW_CLASSES,
} from '../stripLayout';

const constants = [
  ['STAGE_ROW_CLASSES', STAGE_ROW_CLASSES],
  ['STAGE_CONTENT_CLASSES', STAGE_CONTENT_CLASSES],
  ['STAGE_RAIL_CLASSES', STAGE_RAIL_CLASSES],
] as const;

const forbiddenTokens = ['absolute', 'translate', 'top-1/2', 'end-0'];

for (const [name, value] of constants) {
  const tokens = value.trim().split(/\s+/);
  for (const forbidden of forbiddenTokens) {
    assert.ok(
      !tokens.includes(forbidden),
      `${name} must not contain forbidden token "${forbidden}"`
    );
  }
}

const rowTokens = STAGE_ROW_CLASSES.trim().split(/\s+/);
assert.ok(rowTokens.includes('flex'), 'STAGE_ROW_CLASSES must include flex');
assert.ok(
  rowTokens.includes('min-h-[200px]'),
  'STAGE_ROW_CLASSES must include min-h-[200px]'
);

const contentTokens = STAGE_CONTENT_CLASSES.trim().split(/\s+/);
assert.ok(
  contentTokens.includes('min-w-0'),
  'STAGE_CONTENT_CLASSES must include min-w-0'
);
assert.ok(
  contentTokens.includes('flex-1'),
  'STAGE_CONTENT_CLASSES must include flex-1'
);

const railTokens = STAGE_RAIL_CLASSES.trim().split(/\s+/);
assert.ok(
  railTokens.includes('shrink-0'),
  'STAGE_RAIL_CLASSES must include shrink-0'
);
assert.ok(
  railTokens.includes('w-12'),
  'STAGE_RAIL_CLASSES must include w-12'
);

console.log('stripLayout tests passed');
