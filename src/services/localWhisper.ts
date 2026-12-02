/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * On-device speech recognition (prototype). Whisper-tiny int8 (ONNX) run by transformers.js in WASM.
 * Models and wasm are loaded from this same origin only (remote models disabled); no audio is sent anywhere.
 * This is recognition, not Noor's voice. Assets live in public/local-asr/ (not committed).
 */
let asrPromise: Promise<any> | null = null;
export const loadLocalWhisper = () => {
  if (!asrPromise) {
    asrPromise = (async () => {
      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = '/local-asr/models/';
      (env.backends.onnx as any).wasm.wasmPaths = '/local-asr/'; (env.backends.onnx as any).wasm.numThreads = 1;
      return pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', { dtype: 'q8', device: 'wasm' });
    })().catch((e) => { asrPromise = null; throw e; });
  }
  return asrPromise;
};
export const transcribeLocal = async (blob: Blob, lang: 'fr' | 'ar'): Promise<string> => {
  const asr = await loadLocalWhisper();
  const ctx = new OfflineAudioContext(1, 1, 16000);
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
  const out = await asr(buf.getChannelData(0), { language: lang === 'ar' ? 'arabic' : 'french', task: 'transcribe' });
  return String(out?.text || '').trim();
};
