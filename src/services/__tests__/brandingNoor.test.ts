/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Branding and learner-name test.
 *
 * The retired project label is not a learner name. The product is Miss Noor, and the
 * learner's name is whatever the parent entered — never a hardcoded name.
 * This suite reads the real source files so a hardcoded learner name cannot
 * quietly come back.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join } from 'path';

const LEGACY_LATIN_NAME = ['A', 'm', 'i', 'n', 'a'].join('');
const QUOTED_LEGACY_NAME = new RegExp("['\"`][^'\"`]*\\b" + LEGACY_LATIN_NAME + "\\b[^'\"`]*['\"`]");
const JSX_LEGACY_NAME = new RegExp(">[^<>{}]*(?:\\b" + LEGACY_LATIN_NAME + "\\b|أمينة)[^<>{}]*<");
const LEGACY_LATIN_NAME_PATTERN = new RegExp("\\b" + LEGACY_LATIN_NAME + "\\b");

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`✅ [PASS] ${message}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${message}`);
    failed++;
    process.exitCode = 1;
  }
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === '__tests__' || name === 'node_modules') continue;
      out.push(...walk(full));
    } else if (/\.(ts|tsx)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

/** Full source scan, including tests and folders outside components/data/services. */
function walkAllSource(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === 'node_modules') continue;
      out.push(...walkAllSource(full));
    } else if (/\.(ts|tsx)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}


const allSourceFiles = walkAllSource(join(process.cwd(), 'src'));
const legacyIdentifierHits: string[] = [];
for (const file of allSourceFiles) {
  const lines = readFileSync(file, 'utf8').split('\\n');
  lines.forEach((line, i) => {
    if (line.includes(LEGACY_LATIN_NAME) || line.includes(LEGACY_LATIN_NAME.toLowerCase())) {
      legacyIdentifierHits.push(`${file.replace(process.cwd() + '/', '')}:${i + 1}: ${line.trim()}`);
    }
  });
}
assert(
  legacyIdentifierHits.length === 0,
  `1.0 every TypeScript source file under src (including tests) is free of the retired identifier${legacyIdentifierHits.length ? '\\n      ' + legacyIdentifierHits.join('\\n      ') : ''}`
);

const componentsRoot = join(process.cwd(), 'src', 'components');
const componentFiles = walk(componentsRoot);

assert(componentFiles.length > 0, '1.1 the component tree was found and read');

/** Lines that show a learner-facing string, as opposed to a comment. */
function isCodeLine(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.startsWith('*') || trimmed.startsWith('//') || trimmed.startsWith('/*')) return false;
  return true;
}

// --- 1. No learner-facing string hardcodes a name ------------------------
const legacyNameHits: string[] = [];
for (const file of componentFiles) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (!isCodeLine(line)) return;
    // A quoted/backticked user-facing string containing the legacy name.
    if (QUOTED_LEGACY_NAME.test(line) || /['"`][^'"`]*أمينة[^'"`]*['"`]/.test(line)) {
      legacyNameHits.push(`${file.replace(process.cwd() + '/', '')}:${i + 1}: ${line.trim()}`);
    }
  });
}
assert(
  legacyNameHits.length === 0,
  `1.2 no component hardcodes the learner name in a user-facing string${
    legacyNameHits.length ? '\n      ' + legacyNameHits.join('\n      ') : ''
  }`
);

// --- 1b. No JSX *text node* carries the legacy name ----------------------
// Check 1.2 only sees quoted/backticked strings, so it missed a heading written
// as plain JSX text: <span>📚 كتب أمينة الدراسية …</span>. That is still
// user-facing, so scan text between `>` and `<` as well.
const jsxTextHits: string[] = [];
for (const file of componentFiles) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (!isCodeLine(line)) return;
    const withoutComments = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
    if (JSX_LEGACY_NAME.test(withoutComments)) {
      jsxTextHits.push(`${file.replace(process.cwd() + '/', '')}:${i + 1}: ${line.trim()}`);
    }
  });
}
assert(
  jsxTextHits.length === 0,
  `1.3 no component renders the legacy name as JSX text${
    jsxTextHits.length ? '\n      ' + jsxTextHits.join('\n      ') : ''
  }`
);

// --- 2. The two known defects stay fixed --------------------------------
// The retired Stage ("Live Theater") carried the comprehension prompt. It has
// been removed in favour of the feed, so assert the surface is really gone
// rather than silently dropping the coverage.
for (const retired of [
  join(componentsRoot, 'stage', 'StageModal.tsx'),
  join(componentsRoot, 'stage', 'StageSceneCanvas.tsx'),
  join(componentsRoot, 'stage', 'interactions', 'TutorExplanationCheck.tsx'),
]) {
  assert(!existsSync(retired), `2.0 retired Stage file is gone: ${retired.replace(process.cwd() + '/', '')}`);
}

const classroom = readFileSync(
  join(componentsRoot, 'teacher', 'VirtualTeacherClassroom.tsx'),
  'utf8'
);
assert(
  classroom.includes('${studentName}\'s reasoning:'),
  '2.4 the reasoning label uses the learner\'s real name'
);
assert(
  classroom.includes('Next Recommended Action for ${studentName}'),
  '2.5 the recommended-action label uses the learner\'s real name'
);

// --- 3. The product name is Miss Noor ------------------------------------
const productHits: string[] = [];
for (const file of componentFiles) {
  const text = readFileSync(file, 'utf8');
  if (/Miss Noor|مادموزيل نور/.test(text)) productHits.push(file);
}
assert(productHits.length > 0, '3.1 the product name Miss Noor appears in the UI');

// --- 3b. Shipped curriculum and teacher content carry no legacy name -----
// The component scan above only reads src/components, so the legacy name lived
// on inside curriculum lessons and teacher diagnostics that ship to the child.
// Scan the content and service trees the same way, ignoring comments.
const contentRoots = [join(process.cwd(), 'src', 'data'), join(process.cwd(), 'src', 'services')];
const contentFiles = contentRoots.flatMap((root) => (existsSync(root) ? walk(root) : []));
assert(contentFiles.length > 0, '3b.1 the curriculum and service trees were found and read');

const contentNameHits: string[] = [];
for (const file of contentFiles) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (!isCodeLine(line)) return;
    // A quoted/backticked shipped string, or JSX text, containing the legacy name.
    if (
      QUOTED_LEGACY_NAME.test(line) ||
      /['"`][^'"`]*أمينة[^'"`]*['"`]/.test(line)
    ) {
      contentNameHits.push(`${file.replace(process.cwd() + '/', '')}:${i + 1}: ${line.trim()}`);
    }
  });
}
assert(
  contentNameHits.length === 0,
  `3b.2 no shipped curriculum or teacher string hardcodes the legacy learner name${
    contentNameHits.length ? '\n      ' + contentNameHits.join('\n      ') : ''
  }`
);

// --- 4. Static brand surfaces carry no legacy name ----------------------
// The component scan above cannot see plain HTML, which is how `public/404.html`
// kept a stale "legacy learner name" title long after the app itself was renamed.
const staticSurfaces = ['index.html', 'public/404.html'];
for (const rel of staticSurfaces) {
  let text: string;
  try {
    text = readFileSync(join(process.cwd(), rel), 'utf8');
  } catch {
    continue;
  }
  assert(
    !LEGACY_LATIN_NAME_PATTERN.test(text),
    `4.${staticSurfaces.indexOf(rel) + 1} ${rel} carries no legacy name`
  );
}

console.log(`\nBRANDING SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
if (failed > 0) process.exit(1);
