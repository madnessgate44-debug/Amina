#!/usr/bin/env bash
#
# One command: a lesson manifest in, a measured 720x1280 video out.
#
#   bash scripts/lesson-pipeline/build-lesson.sh <lesson-id | manifest.json> [options]
#
# Stages, in order, each one failing loudly and stopping the run:
#
#   1 validate     lessonkit/validate_lesson.py, structure and content rules (S01, S02, R01-R20)
#   2 audio        every spoken line rendered to a WAV (scripts/lesson-pipeline/tts_scenes.py)
#   3 revalidate   validate_lesson.py again with --audio-dir, so R21 checks the real durations
#   4 publish      the build manifest and its audio go where the app serves them
#   5 record       the real player in headless Chromium (scripts/lesson-pipeline/record_lesson.mjs)
#   6 mux          the scene audio laid on the measured timeline, encoded 720x1280 25 fps h264 crf 25
#   7 qa           numbers read back from the file (scripts/lesson-pipeline/qa_video.py)
#
# Options:
#   --previous PATH   previous lesson manifest, for R13 (not copied from the previous lesson)
#   --out DIR         output directory (default artifacts/lesson-pipeline/<lesson-id>)
#   --skip-audio      reuse <out>/manifest.build.json and <out>/audio from an earlier run
#   --port N          port for the dev server this script starts (default 3100)
#   --base-url URL    use an already running server instead of starting one
#   --keep-public     leave the build copy in public/lessons/<lesson-id> for inspection
#
# Zero money: GitHub-hosted runners, free Edge TTS voices, no API key, no card.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

usage() { sed -n '2,30p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 2; }

[ $# -ge 1 ] || usage
LESSON_ARG="$1"; shift
PREVIOUS=""
OUT=""
SKIP_AUDIO=0
PORT="3100"
BASE_URL=""
KEEP_PUBLIC=0
while [ $# -gt 0 ]; do
  case "$1" in
    --previous) PREVIOUS="$2"; shift 2 ;;
    --out) OUT="$2"; shift 2 ;;
    --skip-audio) SKIP_AUDIO=1; shift ;;
    --port) PORT="$2"; shift 2 ;;
    --base-url) BASE_URL="$2"; shift 2 ;;
    --keep-public) KEEP_PUBLIC=1; shift ;;
    -h|--help) usage ;;
    *) echo "unknown option: $1" >&2; usage ;;
  esac
done

# ---- resolve the manifest ---------------------------------------------------
if [ -f "$LESSON_ARG" ]; then
  MANIFEST="$LESSON_ARG"
elif [ -f "docs/text-to-animation/corpus/$LESSON_ARG.manifest.json" ]; then
  MANIFEST="docs/text-to-animation/corpus/$LESSON_ARG.manifest.json"
elif [ -f "docs/text-to-animation/corpus/$LESSON_ARG" ]; then
  MANIFEST="docs/text-to-animation/corpus/$LESSON_ARG"
elif [ -f "public/lessons/$LESSON_ARG/manifest.json" ]; then
  MANIFEST="public/lessons/$LESSON_ARG/manifest.json"
else
  echo "NO MANIFEST for '$LESSON_ARG' (looked for a path, docs/text-to-animation/corpus/<name>.manifest.json, public/lessons/<name>/manifest.json)" >&2
  exit 2
fi

LESSON_ID="$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["lesson_id"])' "$MANIFEST")"
[ -n "$OUT" ] || OUT="artifacts/lesson-pipeline/$LESSON_ID"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"
MANIFEST="$(cd "$(dirname "$MANIFEST")" && pwd)/$(basename "$MANIFEST")"
PUBLIC_DIR="public/lessons/$LESSON_ID"

STAGE="start"
fail() {
  echo "" >&2
  echo "PIPELINE FAILED at stage $STAGE: $1" >&2
  exit 1
}

SERVER_PID=""
PUBLISHED=0
PUBLIC_BACKUP="$OUT/public-backup"
cleanup() {
  if [ -n "$SERVER_PID" ]; then kill "$SERVER_PID" 2>/dev/null || true; wait "$SERVER_PID" 2>/dev/null || true; fi
  # Only touch public/ if this run is the one that wrote there, so a lesson that already ships
  # with the app is never removed by a pipeline that stopped before stage 4.
  if [ "$PUBLISHED" -eq 1 ]; then
    if [ -d "$PUBLIC_BACKUP" ]; then
      rm -rf "$PUBLIC_DIR"; mv "$PUBLIC_BACKUP" "$PUBLIC_DIR"
    elif [ "$KEEP_PUBLIC" -eq 0 ]; then
      rm -rf "$PUBLIC_DIR"
    fi
  fi
}
trap cleanup EXIT

echo "=== lesson pipeline: $LESSON_ID"
echo "    manifest $MANIFEST"
echo "    output   $OUT"

# ---- 1. validate the manifest as written ------------------------------------
STAGE="1 validate"
echo ""
echo "=== 1/7 validate (structure and content rules)"
if ! python3 lessonkit/validate_lesson.py "$MANIFEST" ${PREVIOUS:+--previous "$PREVIOUS"}; then
  fail "the manifest does not pass lessonkit/validate_lesson.py. The failing rules and their own text are printed above; fix the manifest, do not relax the rules."
fi
cp "$MANIFEST" "$OUT/manifest.source.json"

# ---- 2. audio ---------------------------------------------------------------
STAGE="2 audio"
echo ""
echo "=== 2/7 audio"
if [ "$SKIP_AUDIO" -eq 1 ]; then
  [ -f "$OUT/manifest.build.json" ] || fail "--skip-audio needs an earlier $OUT/manifest.build.json"
  echo "    reusing $OUT/manifest.build.json and $OUT/audio"
else
  if ! python3 scripts/lesson-pipeline/tts_scenes.py "$MANIFEST" --out "$OUT"; then
    fail "audio rendering failed. Every failed line is named above with the reason; nothing downstream can run on a lesson with a missing or silent line."
  fi
fi
BUILD="$OUT/manifest.build.json"
AUDIO_DIR="$OUT/audio"
[ -f "$BUILD" ] || fail "no build manifest at $BUILD"

# ---- 3. validate again, now against the rendered audio ----------------------
STAGE="3 revalidate"
echo ""
echo "=== 3/7 validate with --audio-dir (R21 measures every duration)"
if ! python3 lessonkit/validate_lesson.py "$BUILD" --audio-dir "$AUDIO_DIR" ${PREVIOUS:+--previous "$PREVIOUS"}; then
  fail "the built lesson does not pass lessonkit/validate_lesson.py with its own audio. The failing rules and their own text are printed above."
fi

# ---- 4. publish where the app serves it ------------------------------------
STAGE="4 publish"
echo ""
echo "=== 4/7 publish build to $PUBLIC_DIR"
if [ -d "$PUBLIC_DIR" ]; then rm -rf "$PUBLIC_BACKUP"; mv "$PUBLIC_DIR" "$PUBLIC_BACKUP"; fi
PUBLISHED=1
mkdir -p "$PUBLIC_DIR/audio"
cp "$BUILD" "$PUBLIC_DIR/manifest.json"
cp "$AUDIO_DIR"/*.wav "$PUBLIC_DIR/audio/"

# ---- 5. record --------------------------------------------------------------
STAGE="5 record"
echo ""
echo "=== 5/7 record the player"
if [ -z "$BASE_URL" ]; then
  BASE_URL="http://127.0.0.1:$PORT"
  PORT="$PORT" npm run dev > "$OUT/server.log" 2>&1 &
  SERVER_PID=$!
  ready=0
  for _ in $(seq 1 60); do
    if curl -fsS "$BASE_URL/lessons/$LESSON_ID/manifest.json" > /dev/null 2>&1; then ready=1; break; fi
    if ! kill -0 "$SERVER_PID" 2>/dev/null; then break; fi
    sleep 1
  done
  if [ "$ready" -ne 1 ]; then
    tail -40 "$OUT/server.log" >&2 || true
    fail "the dev server never served $BASE_URL/lessons/$LESSON_ID/manifest.json (log above)"
  fi
  echo "    dev server on $BASE_URL (pid $SERVER_PID)"
fi
if ! node scripts/lesson-pipeline/record_lesson.mjs --lesson "$LESSON_ID" --out "$OUT" --base-url "$BASE_URL"; then
  fail "the recording did not reach the end of the lesson. The scene list and the last scene reached are printed above."
fi
RAW="$OUT/raw.webm"
[ -f "$RAW" ] || fail "no recording at $RAW"

# ---- 6. audio track, trim, encode ------------------------------------------
STAGE="6 mux"
echo ""
echo "=== 6/7 lay the audio on the measured timeline and encode"
python3 scripts/lesson-pipeline/build_audio_track.py \
  --timeline "$OUT/timeline.json" --manifest "$BUILD" --audio-dir "$AUDIO_DIR" --out "$OUT/audio-track.wav" \
  || fail "could not lay the scene audio on the timeline measured in the page"

# The video's zero point is the page, not the first scene: cut to the first painted frame, then
# shift by how long scene 1 took to start its own audio.
BLACK_END="$(ffmpeg -hide_banner -i "$RAW" -vf blackdetect=d=0.05:pix_th=0.10 -an -f null - 2>&1 \
  | grep -o 'black_end:[0-9.]*' | tail -1 | cut -d: -f2 || true)"
[ -n "${BLACK_END:-}" ] || BLACK_END="0"
TRIM="$(python3 - "$OUT/timeline.json" "$BLACK_END" <<'PY'
import json, sys
timeline = json.load(open(sys.argv[1]))
black_end = float(sys.argv[2])
starts = [float(a["start"]) for a in timeline.get("audio", [])]
curtain = timeline.get("curtainRemovedAt")
delta = 0.0
if starts and curtain is not None:
    delta = (min(starts) - float(curtain)) / 1000.0
print(f"{max(0.0, black_end + delta):.3f}")
PY
)"
echo "    first painted frame at ${BLACK_END}s, audio starts ${TRIM}s into the recording"
VIDEO="$OUT/$LESSON_ID.mp4"
ffmpeg -y -hide_banner -loglevel error -i "$RAW" -i "$OUT/audio-track.wav" \
  -map 0:v:0 -map 1:a:0 \
  -vf "trim=start=${TRIM},setpts=PTS-STARTPTS,scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=25" \
  -c:v libx264 -preset medium -crf 25 -pix_fmt yuv420p -movflags +faststart \
  -c:a aac -b:a 96k -shortest "$VIDEO" \
  || fail "ffmpeg could not encode $VIDEO"
echo "    wrote $VIDEO ($(du -h "$VIDEO" | cut -f1))"

# ---- 7. qa ------------------------------------------------------------------
STAGE="7 qa"
echo ""
echo "=== 7/7 measure the file"
if ! python3 scripts/lesson-pipeline/qa_video.py \
  --video "$VIDEO" --manifest "$BUILD" --audio-timeline "$OUT/audio-timeline.json" --timeline "$OUT/timeline.json" --out "$OUT/qa"; then
  fail "the encoded video failed its numeric QA. Every measurement and its threshold are printed above."
fi

# ---- summary ----------------------------------------------------------------
{
  echo ""
  echo "=== DONE $LESSON_ID"
  echo "    video  $VIDEO"
  echo "    qa     $OUT/qa/qa.json"
  sed -n '1,40p' "$OUT/qa/qa.md"
} | tee "$OUT/summary.md"

if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo ""
    echo "### $LESSON_ID"
    sed -n '1,40p' "$OUT/qa/qa.md"
    echo ""
    echo "Video: \`$LESSON_ID.mp4\` (artifact)"
  } >> "$GITHUB_STEP_SUMMARY"
fi
