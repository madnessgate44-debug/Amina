#!/usr/bin/env python3
"""Assemble one lesson: per-scene mp4s + per-scene wavs -> final mp4.

Usage: python3 assemble.py <lesson-id> <scene-count> [out.mp4]
Reads renders/<id>-s<i>.mp4 and public/lessons/<id>/audio/scene-<i>.wav,
writes renders/<id>-final.mp4 (or the given out path).
"""
import subprocess, sys, wave, os

def dur(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))

def wav_frames(path):
    with wave.open(path) as w:
        return w.getparams(), w.readframes(w.getnframes())

def assemble(lid, n, out):
    base=f'public/lessons/{lid}'
    R=f'renders/{lid}'
    params=None; parts=[]
    for i in range(n):
        vd = dur(f'{R}-s{i}.mp4')
        p, frames = wav_frames(f'{base}/audio/scene-{i}.wav')
        params = p
        lead = int(0.5*p.framerate)*p.sampwidth*p.nchannels
        total = int(vd*p.framerate)*p.sampwidth*p.nchannels
        body = b'\x00'*lead + frames
        body += b'\x00'*max(0, total-len(body))
        parts.append(body[:total])
    with wave.open(f'{R}-audio.wav','wb') as w:
        w.setparams(params); w.writeframes(b''.join(parts))
    lst=''.join(f"file '{os.path.abspath(R + '-s' + str(i) + '.mp4')}'\n" for i in range(n))
    open(f'{R}-concat.txt','w').write(lst)
    subprocess.run(['ffmpeg','-y','-f','concat','-safe','0','-i',f'{R}-concat.txt','-c','copy',f'{R}-video.mp4'],check=True,capture_output=True)
    subprocess.run(['ffmpeg','-y','-i',f'{R}-video.mp4','-i',f'{R}-audio.wav','-c:v','copy','-c:a','aac','-shortest',out],check=True,capture_output=True)
    print(lid, 'video', dur(f'{R}-video.mp4'), 'final', dur(out))

if __name__=='__main__':
    assemble(sys.argv[1], int(sys.argv[2]), sys.argv[3] if len(sys.argv)>3 else f'renders/{sys.argv[1]}-final.mp4')
