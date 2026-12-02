#!/usr/bin/env python3
"""Assemble one lesson: per-scene mp4s + per-scene wavs -> final mp4.

Usage: python3 assemble.py <lesson-id> <scene-count> [out.mp4]
Reads renders/<id>-s<i>.mp4 and public/lessons/<id>/audio/scene-<i>.wav,
writes renders/<id>-final.mp4 (or the given out path), and rebuilds captions
against the actual rendered scene durations.
"""
import json, subprocess, sys, wave, os

LEAD_IN = 0.5

def dur(p):
    return float(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'csv=p=0', p
    ]))

def wav_frames(path):
    with wave.open(path) as w:
        return w.getparams(), w.readframes(w.getnframes())

def srt_time(seconds):
    total_ms = max(0, int(round(seconds * 1000)))
    hours, remainder = divmod(total_ms, 3_600_000)
    minutes, remainder = divmod(remainder, 60_000)
    whole_seconds, milliseconds = divmod(remainder, 1000)
    return f'{hours:02d}:{minutes:02d}:{whole_seconds:02d},{milliseconds:03d}'

def write_actual_captions(lid, n, video_durations, audio_durations):
    runtime_path = 'src/scenes/lesson_runtime.ts'
    with open(runtime_path, encoding='utf-8') as source_file:
        source = source_file.read()
    marker = 'export const RUNTIME: any = '
    if marker not in source:
        raise ValueError(f'Cannot find generated lesson runtime in {runtime_path}')
    runtime_json = source.split(marker, 1)[1].rsplit(';', 1)[0].strip()
    runtime = json.loads(runtime_json)
    scenes = runtime.get('scenes', [])
    if len(scenes) != n:
        raise ValueError(f'Runtime has {len(scenes)} scenes but assemble received {n}')

    captions = []
    scene_start = 0.0
    for i, scene in enumerate(scenes):
        text = scene.get('narration', '').strip()
        start = scene_start + LEAD_IN
        # Audio is padded/truncated to the rendered clip length below. Keep
        # the subtitle end inside that same clip to prevent timeline drift.
        end = min(start + audio_durations[i], scene_start + video_durations[i])
        if text and end > start:
            captions.append(
                f'{len(captions) + 1}\\n{srt_time(start)} --> {srt_time(end)}\\n{text}\\n'
            )
        scene_start += video_durations[i]

    captions_path = f'public/lessons/{lid}/captions.srt'
    with open(captions_path, 'w', encoding='utf-8') as output:
        output.write('\\n'.join(captions) + ('\\n' if captions else ''))

def assemble(lid, n, out):
    base = f'public/lessons/{lid}'
    R = f'renders/{lid}'
    params = None
    parts = []
    video_durations = []
    audio_durations = []
    for i in range(n):
        video_duration = dur(f'{R}-s{i}.mp4')
        video_durations.append(video_duration)
        p, frames = wav_frames(f'{base}/audio/scene-{i}.wav')
        params = p
        audio_duration = len(frames) / (p.framerate * p.sampwidth * p.nchannels)
        audio_durations.append(audio_duration)
        lead = int(LEAD_IN * p.framerate) * p.sampwidth * p.nchannels
        total = int(video_duration * p.framerate) * p.sampwidth * p.nchannels
        body = b'\\x00' * lead + frames
        body += b'\\x00' * max(0, total - len(body))
        parts.append(body[:total])

    with wave.open(f'{R}-audio.wav', 'wb') as w:
        w.setparams(params)
        w.writeframes(b''.join(parts))

    lst = ''.join(
        f"file '{os.path.abspath(R + '-s' + str(i) + '.mp4')}'\\n"
        for i in range(n)
    )
    with open(f'{R}-concat.txt', 'w', encoding='utf-8') as concat_file:
        concat_file.write(lst)

    subprocess.run([
        'ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i',
        f'{R}-concat.txt', '-c', 'copy', f'{R}-video.mp4'
    ], check=True, capture_output=True)
    subprocess.run([
        'ffmpeg', '-y', '-i', f'{R}-video.mp4', '-i', f'{R}-audio.wav',
        '-c:v', 'copy', '-c:a', 'aac', '-shortest', out
    ], check=True, capture_output=True)

    write_actual_captions(lid, n, video_durations, audio_durations)
    print(lid, 'video', dur(f'{R}-video.mp4'), 'final', dur(out),
          'captions', f'public/lessons/{lid}/captions.srt')

if __name__ == '__main__':
    assemble(sys.argv[1], int(sys.argv[2]),
             sys.argv[3] if len(sys.argv) > 3 else f'renders/{sys.argv[1]}-final.mp4')
