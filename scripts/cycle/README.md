# Explanation-video renderer (the night look)

A single-page renderer that draws a lesson as clean graphics in the night palette: no Noor, no
photographs, no painted plates. Every value is a pure function of `t`, so a frame can be asked for
by time and captured exactly.

It is **not** the app player. The app player (`src/components/curriculum/ManifestPlayer.tsx` plus
`BoardCam`) draws the in-app lesson: painted plates, paper sheets, Noor's poses. This renderer is a
separate graphic system for video export, and it is the one that drew the water-cycle explanation.

## Files

| file | what it is |
| --- | --- |
| `src/dev/cycle.tsx` | the renderer: five page types (cycle loop, two panels, chain, mind map, question card) drawn in SVG, night palette, grain generated in code |
| `src/dev/cycle.html` | the page that mounts it |
| `vite.cycle.config.ts` | dev-server config that serves it without the whole app graph |
| `scripts/cycle/capcycle.mjs` | frame capture: headless Chrome over CDP, sets `t`, waits two animation frames, screenshots |
| `scripts/cycle/still.mjs` | single stills at chosen `t` values, for looking at pages while building |
| `scripts/cycle/cycle_timeline.py` | fills beat timings from the measured narration WAVs and writes `timeline.json` |

## Reproduce

```bash
# 1. narration: one WAV per beat, 24 kHz mono 16-bit, named by beat id
#    (the beat ids come from the plan; the water-cycle lesson used n01..n10)

# 2. beat timings from the measured audio
python3 scripts/cycle/cycle_timeline.py <audio_dir> <plan.json>

# 3. dev server
npx vite --config vite.cycle.config.ts
#    page: http://127.0.0.1:5173/src/dev/cycle.html

# 4. capture, 720x1280 at 25 fps
W=720 H=1280 DSF=1 node scripts/cycle/capcycle.mjs <frames_dir> 0 1635 25

# 5. narration track: pad each line, concat, pad the tail to the end card
#    ffmpeg -i nNN.wav -af apad=pad_dur=0.35 ... then concat, then apad=whole_dur=<total>

# 6. encode
ffmpeg -y -framerate 25 -i <frames_dir>/%05d.jpg -i narration.wav \
  -c:v libx264 -preset medium -crf 25 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart -shortest out.mp4
```

## Gates measured on the export

- `ffprobe`: 720x1280, h264, 25/1 fps, frames = duration x 25
- `volumedetect`: mean about -15 dB (narration present, nothing clipping)
- `freezedetect n=0.0005 d=0.1`: **0 events**. The grain is generated in code and shifted every
  frame for exactly this: these pages are flat, and a freeze detector counts changed area, not
  changed amount.
- end card 2.0 s, file ends there

## Note on the grain

There is no image asset. `makeGrain()` in `cycle.tsx` fills a 128x128 canvas tile from a seeded PRNG
and hands back a data URL; the page tiles it and shifts it a couple of pixels per frame. If you ever
see freeze events on a flat page, that is the thing to check first.
