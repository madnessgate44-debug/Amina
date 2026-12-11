# Noor animation and video review package

Branch `review/animation-media-package`, based on main at 8753393 (PR #219 merged, untouched). Draft PR, not for merge.

Everything here is a real file copied from the repo or from the local build machine. Nothing is a mock-up. Screenshots were captured by Playwright + Chrome against the built app, with the test student name "Test".

Scope (Ahmad): all animations except Mademoiselle Noor's character animation. No character animation is created, exported or included. Her existing artwork, the splash art, the old character motion experiments and the character component are left out. Videos that show her use only her existing flat portrait image as an overlay.

Start here:
1. `videos/sci-g5t2-l1.mp4` (+ `subtitles/sci-g5t2-l1.srt`): the pilot lesson video.
2. `videos/noor-app-walkthrough.mp4`: the app journey recording.
3. `videos/feed-1..3-*.mp4`: the three feed clips.
4. `inventory/ANIMATION_ASSET_INVENTORY.md` and `inventory/ANIMATION_COMPONENT_MAP.md`: every asset (path, format, size, duration, fps, who uses it, complete or not) and how each animation is wired.
5. `animations/NOOR_MOTION_SYSTEM.md`: the motion design doc.
6. `contact-sheets/` and `screenshots/`: begin/middle/end frames, contact sheets, 390x844 and 1365x900 states, and the 3-language screen contact sheets (`v2-contact-fr|ar|en.png`).

Folders: inventory/, videos/, subtitles/, diagrams/ (99 static SVG), illustrations/ (PNG + audio), animations/ (CSS keyframes, media scripts, motion doc, generic Motion Canvas test), source/ (real source, original paths kept), screenshots/, contact-sheets/, metadata/ (ffprobe JSON per video, manifest, SHA256SUMS.txt).

See section 7 of the inventory for what was excluded and what could not be uploaded.
