#!/bin/bash
# Render every scene of a built lesson and assemble the final mp4.
# Usage: ./render-lesson.sh lessons/<manifest>.json
# Run build-lesson.py on the manifest first (it generates the runtime + audio).
set -e
M=$1
LID=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$M")
N=$(python3 -c "import json,sys;print(len(json.load(open(sys.argv[1]))['scenes']))" "$M")
mkdir -p renders
for i in $(seq 0 $((N-1))); do
  echo "export const ONLY_SCENE = $i;" > src/scenes/render_index.ts
  OUT=renders/${LID}-s${i}.mp4 node render.mjs
done
python3 assemble.py "$LID" "$N"
