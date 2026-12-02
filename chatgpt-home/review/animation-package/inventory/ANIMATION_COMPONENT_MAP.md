# Animation component map

How each animation works and what it depends on. Source copies are in `source/` with original paths preserved. Items marked (excluded) are imported by the code but deliberately NOT in the package because they render the Noor character or are unrelated services.

## LessonPlayer (video lesson)
- `src/components/lesson/LessonPlayer.tsx`: props videoSrc, captionsSrc, portraitSrc; HTML `<video>`, SRT parsed in the component, controls, quiz handoff near the end.
- Mounted by `src/components/home/HomeScreen.tsx` (hero button, around line 1095) with `/lessons/sci-g5t2-l1.mp4` and `/lessons/sci-g5t2-l1.srt`.
- The portrait is a flat `<img>` of `/noor/cut/portrait.png` (existing artwork, excluded). No character animation.

## ElbowDiagram and MuscleLessonAnimation (interactive diagram)
- `ElbowDiagram.tsx`: pure SVG. `elbowGeometry(bend)` computes joint, bone and muscle positions from a 0 to 115 degree bend. The pose sets contraction colour, labels and highlight.
- `MuscleLessonAnimation.tsx`: MUSCLE_STEPS (6 steps, each a pose plus French/Arabic text), timer autoplay, step bar, slider (`poseFromSlider`), speech via `tutorSpeechService` (excluded), existing `NourCharacter` in a corner (excluded).
- Entry points: `LessonStudyModal.tsx` (button "Explication animée", lesson id off_scifr_2026_u1_l1) and `NoorSessionScreen.tsx`. ElbowDiagram alone: `NoorTeacherLesson.tsx`, `ConceptC.tsx`.

## Feed
- `FeedScreen.tsx` builds the queue. `ReelCard.tsx` renders each card with the CSS keyframes in `animations/index.css.feed-keyframes.css` (rise, word, pop, tile, shake, correct, confetti, xp). `ReelMedia.tsx` plays catalog media (video, SVG, audio, loading spinner, error state). `ReelVisual.tsx`, `services/reels/reelVisual.ts` and `reelVisualCanvas.ts` draw concept visuals on a canvas. Also `PlayCard.tsx`, `TreasureHuntCard.tsx`, `ProgressBand`, `ProgressPill` and the layout helpers (*.ts).
- Media comes from `src/data/media/mediaCatalog.ts` (ids to files in `public/media/...`; types in `src/types/media.ts`).
- Feedback animations: shake on a wrong answer, correct pulse, confetti and XP float. A reduced-motion media query turns them off.

## Scene engine (experimental)
- `src/services/noorScene/noorScene.ts` (scene, object and action types), `sceneEngine.ts` (pure `stateAt(scene, step, progress)` using affine matrices), `noorSceneRoute.ts`, `NoorSceneBoard.tsx`, `src/dev/sceneFixture.tsx` mounted by `scene-fixture.html`. The objects are generic shapes. Not used in the main journey.

## Screen transitions and loading
- Tab switching and shell: `src/components/layout/AppShell.tsx`. Splash: `src/components/splash/SplashScreen.tsx`. Transitions are simple fades and slides and are the weakest part (Ahmad scored them 3/10). Recording: `videos/noor-lesson-transitions.mp4`.
- Loading states: spinner in ReelMedia; loading screens captured in `screenshots/v2-loading-*.png`.

## Video production pipeline (outside the app runtime)
- The pilot lesson and feed clips were rendered by a pipeline agent from `metadata/noor-lesson-manifest.json` (scenes with visual, motion, narration; the voice is a placeholder local Piper voice). Motion vocabulary: `animations/NOOR_MOTION_SYSTEM.md`. Scripts: `animations/build_animation_frames.py`, `animations/build-media.sh`.
