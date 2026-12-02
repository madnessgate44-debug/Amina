// Client voice test (French only). Kokoro-82M (Apache-2.0) runs in the browser; the model and voice file
// are downloaded from Hugging Face on first use. Only line text (book paraphrase) goes to /api/noor-ipa. Never child audio.
let ttsP: Promise<any> | null = null;
export const loadVoice = () => (ttsP ||= Promise.all([import('kokoro-js'), import('@huggingface/transformers')]).then(([m, tf]) => {
  // run the ONNX wasm in a worker so the page (and the animation) stays responsive during synthesis
  try { (tf.env as any).backends.onnx.wasm.proxy = true; } catch { /* keep default */ }
  return m.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'wasm' });
}));
export async function synth(text: string): Promise<{ blob: Blob; seconds: number; genMs: number }> {
  const t0 = performance.now();
  const r = await fetch('/api/noor-ipa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, language: 'fr' }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ipa) throw new Error(j?.error || `http-${r.status}`);
  const tts = await loadVoice();
  const { input_ids } = tts.tokenizer(j.ipa, { truncation: true });
  const audio = await tts.generate_from_ids(input_ids, { voice: 'ff_siwis', speed: 1 });
  return { blob: audio.toBlob(), seconds: audio.audio.length / audio.sampling_rate, genMs: performance.now() - t0 };
}
