# Mademoiselle Noor (Amina repo): STATUS-NEXT

Rewritten 2026-12-01. The old version of this file said every fact was "unverified" and listed tickets N-1 to N-3 as the only work. That was wrong. The real ledger is `docs/STATUS.md` (newest entry: run 31, 2026-11-13). This file is a short, honest summary of it. If the two disagree, `docs/STATUS.md` wins.

Tags: [V] = read or measured by me on 2026-12-01 or recorded as verified in docs/STATUS.md. [NV] = not verified.

## What exists
- Live app: https://amina-nine-sepia.vercel.app . On 2026-12-01 the page loads and shows the Arabic onboarding ("Step 1 of 4", asks for name, girl/boy, age). [V]
- Product name "Miss Noor" (teacher persona "Miss Nour"); this repo is `Amina`. Grade 5, Egyptian curriculum, French track. Arabic, French, English. Navigation: HOME | FEED | LIBRARY | NOOR. [V per STATUS.md]
- Shipped and recorded as live-proved in STATUS.md up to run 31 (2026-11-13): full-screen feed, voice turn-taking in the feed, no repeated questions in a session (PR #166), French days no longer collapse to a stub feed (PR #155), a first feed fills to its target length (PR #163), the session ends with a working home button (PR #173), the queue is frozen during a session (PR #176). [V per STATUS.md; not re-run today]

## Known gaps (from STATUS.md "Next" lines)
- Some question reels have no answer buttons (option-less `hook_question`). The fix needs a pool fallback.
- Arabic misconception content: 56 entries are Arabic-latin-only; all 28 French-Science-2026 lessons are French-only.
- English: `exercisesByLanguage.en` exists for 0 lessons.
- French-track: about 30 of 53 concepts are narration-only for a French child.
- Term 2, French 1/2 and Arabic calligraphy are blocked on source books.
- No PDF-to-animated-lesson pipeline. Tickets N-2 (PDF ingest) and N-3 (page-to-lesson) in `docs/TICKETS.md` are the plan; their state is [NV].
- Live browser proof at 390x844 was NOT RUN in the latest recorded gate on STATUS.md line 128 and line 182 (browser automation could not start). Do not claim it.

## Automation
- STATUS.md describes an "autonomous owner window" automation with id `216fd7ae-94a1-4779-a3cd-e95b6053166b`, cron `0 */2 * * *`. It runs outside GitHub. No workflow in `.github/workflows/` has a `schedule:` or `cron:` trigger (checked 2026-12-01: ci, deploy-pages, engineering-execution-os-compliance, ministry-science-pdf-source-audit). The newest log entry is 2026-11-13, so do not assume it is still running. [V for workflows, NV for the external automation]

## Not verified today
- Whether `npm test`, `npx tsc --noEmit` and `npm run build` pass on current `main`. Check the Actions tab.
- Which PRs are open (STATUS.md names #7 and #8 as never-merge archives).

## How to run and test
`npm install`, `npm run dev`. Test with `npm test`; type check with `npx tsc --noEmit`; build with `npm run build`. (These are the gate commands STATUS.md records.)
