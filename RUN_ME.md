# Mademoiselle Noor first implementation: how to run

Needs Node 20+ and npm.

    npm ci --legacy-peer-deps
    npm run build
    npx vite preview --port 4173     # then open http://localhost:4173 (use a phone-size window)
    npm test                          # all suites

Voice, Ask Noor, Train me and other AI parts need the server API keys (see .env.example if present). Without them the app shows its normal "Noor isn't available" notice. This build was not tested against live AI.

Where to look: Library > Unit index > Science > "Les os et les muscles" > view details > animated explanation (the one authored animation). Feed: play breaks after every third card. Home: daily check-in. Library > My Books > open a book: page-range picker.

See NOOR_PLAN_NOTES.md for what is real, what is a deterministic sample, and what is unfinished.
