TICKET N-1 — Audit

Tool: OpenHands
Goal: Read every file in the repo and write accurate findings into docs/STATUS.md.

Files to touch: docs/STATUS.md

Files not to touch: Any source file, any config, any test

Behaviour:

Read AGENTS.md, ENGINEERING_EXECUTION_OS.md, all src/ files, package.json, vercel.json if present
Confirm: which tabs are implemented vs stubbed
Confirm: which npm scripts pass vs fail
Confirm: Gemini integration wired or placeholder
Confirm: PR #18/#19 actual merged state
Write findings as a flat list under ## Audit Findings in docs/STATUS.md

Proving command:


cat docs/STATUS.md

Paste full output in PR body.

Out of scope: Fixing anything. Adding anything.

Done means: PR open, full STATUS.md pasted in PR body, ready for Claude audit.

TICKET N-2 — PDF Ingestion Endpoint

Tool: OpenHands
Goal: Accept a PDF upload, extract text page by page, return structured JSON per page.

Files to touch: New file only: src/api/ingest-pdf.js (or .ts matching repo convention)

Files not to touch: All existing src/, all existing tests, vercel.json

Behaviour:

Use pdf-parse (free, no key)
Input: multipart PDF upload
Output: { pages: [ { page: 1, text: "..." }, ... ] }
Max file size guard: 10MB, return 400 if exceeded
No auth required (internal endpoint)

Proving command:


curl -X POST http://localhost:3000/api/ingest-pdf \
  -F "file=@test.pdf" | jq .

Paste response JSON in PR body. Must show at least 2 pages with non-empty text.

Out of scope: Lesson generation, animation, narration, UI changes.

Done means: PR open, curl output pasted in PR body, ready for Claude audit.

TICKET N-3 — Page-to-Lesson Prompt (Gemini)

Tool: OpenHands
Goal: Take one page of extracted text, call Gemini, return a lesson object: title, 3 bullet points, one quiz question.

Files to touch: New file only: src/api/generate-lesson.js (or .ts)

Files not to touch: ingest-pdf, all existing src/, all tests

Behaviour:

Input: { page: 1, text: "..." }
Calls Gemini (model: gemini-1.5-flash, free tier)
Gemini API key read from env GEMINI_API_KEY — never hardcoded
Output: { title: "", bullets: ["","",""], quiz: { question: "", options: ["","","",""], answer: 0 } }
If Gemini fails: return { error: "generation failed", raw: "" } — no crash

Proving command:


curl -X POST http://localhost:3000/api/generate-lesson \
  -H "Content-Type: application/json" \
  -d '{"page":1,"text":"sample text about fractions"}' | jq .

Paste response in PR body. Must show populated title, 3 bullets, 1 quiz question.

Out of scope: Animation, narration, UI, database storage.

Done means: PR open, curl output pasted in PR body, ready for Claude audit.
