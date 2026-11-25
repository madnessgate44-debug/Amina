// Server-side only. espeak-ng (GPL-3.0-or-later) runs on our server and only IPA text leaves it.
// GPLv3 s.0: "Mere interaction with a user through a computer network, with no transfer of a copy, is not conveying."
// Never import this file from client code, and never copy the espeak-ng wasm into a client bundle.
import type { Request, Response } from 'express';
let mod: any = null;
async function phon(text: string, voice: string): Promise<string> {
  // @ts-ignore no types published
  mod = mod || (await import('espeak-ng')).default;
  const latin1 = Uint8Array.from(Array.from(text, (c) => c.charCodeAt(0) & 255)); // the wasm reads Latin-1
  const e = await mod({ arguments: ['--phonout', 'gen', '--sep=""', '-q', '-b=1', '--ipa=3', '-v', voice, '-f', 'in.txt'], preRun: [(m: any) => m.FS.writeFile('in.txt', latin1)] });
  return String(e.FS.readFile('gen', { encoding: 'utf8' })).replace(/[-_]/g, '').replace(/\s+/g, ' ').trim();
}
const hits = new Map<string, number[]>();
export async function ipaHandler(req: Request, res: Response) {
  const text = typeof req.body?.text === 'string' ? req.body.text.replace(/\s+/g, ' ').trim().slice(0, 400) : '';
  if (!text) return res.status(400).json({ error: 'bad-input' });
  if (req.body?.language === 'ar') return res.status(501).json({ error: 'ar-voice-unavailable' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim();
  const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (arr.length >= 30) return res.status(429).json({ error: 'rate-limited' });
  arr.push(now); hits.set(ip, arr); if (hits.size > 2000) hits.clear();
  try { return res.json({ ipa: await phon(text, 'fr') }); } catch { return res.status(500).json({ error: 'phoneme-failed' }); }
}
