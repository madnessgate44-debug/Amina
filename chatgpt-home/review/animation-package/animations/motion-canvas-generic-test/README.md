Generic Motion Canvas CPU render test (no Noor assets).
Needs: Node 22, npm, google-chrome, ffmpeg.
1. npm ci
2. node render.mjs   (starts Vite on :9000, headless Chrome clicks Render, frames land in output/project/*.png; the script loops about 2 min then closes, kill early once frames stop growing)
3. ffmpeg -framerate 60 -i output/project/%06d.png -c:v libx264 -pix_fmt yuv420p out.mp4
Notes: scaffold command is interactive, project was hand-written. vite.config.ts uses a default-export workaround. PNG frames have transparency: viewers show white or black background.
Versions: see package-lock.json (core/2d/ui/vite-plugin 3.17.x, vite 4.5.14, puppeteer-core 22).
