// Replaces the `phonemizer` package (it bundles espeak-ng, GPL-3.0) in the CLIENT build.
// Phonemes come from the server route /api/noor-ipa instead; this must never run client-side.
export async function phonemize(): Promise<string[]> { throw new Error('client phonemizer disabled'); }
export default { phonemize };
