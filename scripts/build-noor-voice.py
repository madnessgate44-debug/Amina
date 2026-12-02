#!/usr/bin/env python3
"""Pre-render Miss Noor's French lesson voice OFFLINE with the open-weights Kokoro-82M model
(Apache-2.0) and its ff_siwis French voice. Build-time only: no network, no API key, no cost,
no child audio. Input: JSON from `npx tsx scripts/dump-multiples-script.ts`. Output: public/noor-voice/<lessonId>/<key>.mp3 + manifest.json (durations)."""
import json, subprocess, sys, tempfile, os
import soundfile as sf
from kokoro_onnx import Kokoro
lines = json.load(open(sys.argv[1]))
k = Kokoro('/tmp/kk/kokoro-v1.0.int8.onnx', '/tmp/kk/voices-v1.0.bin')
root = 'public/noor-voice'
manifest = {}
for lid, ls in lines.items():
    os.makedirs(f'{root}/{lid}', exist_ok=True)
    manifest[lid] = {}
    for key, text in ls.items():
        a, sr = k.create(text, voice='ff_siwis', speed=0.95, lang='fr-fr')
        with tempfile.NamedTemporaryFile(suffix='.wav') as t:
            sf.write(t.name, a, sr)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-codec:a', 'libmp3lame', '-b:a', '64k', f'{root}/{lid}/{key}.mp3'], check=True)
        manifest[lid][key] = round(len(a) / sr * 1000)
json.dump(manifest, open(f'{root}/manifest.json', 'w'), indent=1)
print(json.dumps(manifest))
