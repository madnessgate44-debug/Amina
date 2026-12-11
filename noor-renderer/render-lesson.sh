#!/bin/bash
# Render every scene of a built lesson and assemble the final mp4.
# Usage: ./render-lesson.sh lessons/<manifest>.json
# Run build-lesson.py on the manifest first (it generates the runtime + audio).
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 lessons/<manifest>.json" >&2
  exit 2
fi

M=$1
LID=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$M")
N=$(python3 -c "import json,sys;print(len(json.load(open(sys.argv[1]))['scenes']))" "$M")

# render_index.ts is tracked source. Preserve the caller's version even when
# rendering fails or is interrupted, rather than leaving the last scene index.
INDEX=src/scenes/render_index.ts
INDEX_BACKUP=$(mktemp)
cp -p "$INDEX" "$INDEX_BACKUP"
restore_render_index() {
  cp -p "$INDEX_BACKUP" "$INDEX"
  rm -f "$INDEX_BACKUP"
}
trap restore_render_index EXIT

mkdir -p renders
for ((i = 0; i < N; i++)); do
  printf 'export const ONLY_SCENE = %s;\n' "$i" > "$INDEX"
  OUT="renders/${LID}-s${i}.mp4" node render.mjs
done
python3 assemble.py "$LID" "$N"
