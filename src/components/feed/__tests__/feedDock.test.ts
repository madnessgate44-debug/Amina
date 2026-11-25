import assert from 'node:assert/strict';
import {
  NOOR_DOCK_CLASSES,
  NOOR_DOCK_HEIGHT_PX,
  NOOR_NAV_CLEARANCE_PX,
  NOOR_SUMMON_MENU_CLASSES,
  NOOR_SUMMON_ROOT_CLASSES,
  noorDockStyle,
} from '../feedDock';

const classConstants = [
  NOOR_DOCK_CLASSES,
  NOOR_SUMMON_ROOT_CLASSES,
  NOOR_SUMMON_MENU_CLASSES,
];

for (const cls of classConstants) {
  assert.ok(!cls.includes('fixed'), `Expected class string not to contain "fixed": ${cls}`);
}

assert.ok(NOOR_DOCK_CLASSES.includes('shrink-0'), 'Expected NOOR_DOCK_CLASSES to contain "shrink-0"');
assert.ok(NOOR_DOCK_CLASSES.includes('h-16'), 'Expected NOOR_DOCK_CLASSES to contain "h-16"');

assert.equal(noorDockStyle().marginBottom, 80);
assert.equal(NOOR_NAV_CLEARANCE_PX, 80);

assert.equal(NOOR_DOCK_HEIGHT_PX, 4 * 16);

assert.ok(NOOR_SUMMON_MENU_CLASSES.includes('absolute'), 'Expected menu classes to contain "absolute"');
assert.ok(NOOR_SUMMON_MENU_CLASSES.includes('bottom-full'), 'Expected menu classes to contain "bottom-full"');

console.log('feedDock tests passed');

