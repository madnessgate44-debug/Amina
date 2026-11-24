# Mademoiselle Noor plan: first implementation (branch noor/mademoiselle-noor-plan)

Run: `npm ci --legacy-peer-deps && npm run build && npx vite preview`. Tests: `npm test`. AI features (Ask Noor, Train me, voice) need the server /api keys.

Real: Arabic name, approved character art with expression states (no lip-sync), one hand-authored elbow animation (lesson "Les os et les muscles" only), like-based feed ordering, summon control, page-range explain (1-4 pages, one request per page), play breaks, daily check-in.
Deterministic samples: jokes, hunts, say-it, tap-order, times tables, check-in replies (authored, no AI, nothing saved or sent).
Not done: text/chapter selection, camera capture, speech scoring, general book-to-animation, full Noor tab redesign.

Stage 2 additions: PDF text-passage selection (tick paragraphs from the page's text layer; only ticked text is sent, no image), chapters list (from the PDF's own outline, else inferred from heading-like lines and labelled "inferred"; scanned PDFs and image books get no passage selection or chapters), Noor tab opens with the daily check-in.
