# Lesson pipeline

One command takes a lesson manifest and produces a measured video:

```bash
bash scripts/lesson-pipeline/build-lesson.sh science-g5-t2-u10-l1-earth-systems
```

The same command runs in CI through `.github/workflows/noor-lesson-pipeline.yml` (Actions -> "Noor lesson pipeline" -> Run workflow), which defaults to one lesson per subject.

## What it does

| stage | what runs | what it proves |
|---|---|---|
| 1 validate | `lessonkit/validate_lesson.py` | the manifest matches schema 3.2 and rules S01, S02, R01-R20 |
| 2 audio | `tts_scenes.py` | every spoken line is a real 24 kHz WAV; `duration_ms` is set from the file, and board steps and overlays are retimed with it |
| 3 revalidate | `lessonkit/validate_lesson.py --audio-dir` | R21: every `duration_ms` is within 200 ms of its own audio |
| 4 publish | `public/lessons/<lesson-id>/` | the app serves exactly what was validated |
| 5 record | `record_lesson.mjs` | the real player, driven the way a child on the guaranteed path drives it, recorded in headless Chromium at 720x1280 |
| 6 mux | `build_audio_track.py` + ffmpeg | the scene audio laid on the offsets measured in the page, then h264 crf 25 at 25 fps |
| 7 qa | `qa_video.py` | width, height, fps, frames, duration, audio level, freeze events, and a frame from every explanation method |

Every stage stops the run on failure and prints its own reason. A validator failure prints the rule ids and their titles, so the fix is the rule's text, not a guess.

## Audio

The audio stage is free and keyless: the public Microsoft Edge neural voices through `edge-tts`, `ar-EG-SalmaNeural` for the corpus, which is taught in Egyptian Arabic. Nothing is sent to a paid service and no card is involved.

The manifest is the plan, the audio is the truth. A line that renders longer than the draft planned does not leave the board finishing early, and a line that renders shorter cannot push a board step past the end of its scene (R01), because each scene's `duration_ms`, board steps and overlays are retimed together.

## Output

`artifacts/lesson-pipeline/<lesson-id>/`

- `<lesson-id>.mp4` — 720x1280, 25 fps, h264 crf 25, AAC audio
- `qa/qa.json`, `qa/qa.md` — every measurement and its threshold
- `qa/frames/` — one frame per explanation method, with the flat-colour share of each
- `manifest.build.json`, `timeline.json`, `audio-timeline.json`, `audio-track.wav`

`artifacts/` is scratch space and is not committed; CI uploads it as a run artifact.

## Options

```
--previous PATH   previous lesson manifest, for R13 (not copied from the previous lesson)
--out DIR         output directory (default artifacts/lesson-pipeline/<lesson-id>)
--skip-audio      reuse an earlier manifest.build.json and audio
--port N          port for the dev server the script starts (default 3100)
--base-url URL    use an already running server
--keep-public     leave the build copy in public/lessons/<lesson-id>
```
