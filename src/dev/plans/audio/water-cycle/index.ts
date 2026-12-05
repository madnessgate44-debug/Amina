// generated. water-cycle narration as base64 text, because this repo cannot take binary uploads.
// Decoded to a blob URL once per beat and cached for the life of the page.

import n01 from "./n01";
import n02 from "./n02";
import n03 from "./n03";
import n04 from "./n04";
import n05 from "./n05";
import n06 from "./n06";
import n07 from "./n07";
import n08 from "./n08";
import n09 from "./n09";
import n10 from "./n10";

const RAW: Record<string, string> = {
  n01,
  n02,
  n03,
  n04,
  n05,
  n06,
  n07,
  n08,
  n09,
  n10,
};

const cache = new Map<string, string>();

/** Blob URL for a beat's narration, or undefined when the beat has none. */
export function beatAudioUrl(id: string): string | undefined {
  const b64 = RAW[id];
  if (!b64) return undefined;
  const hit = cache.get(id);
  if (hit) return hit;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
  cache.set(id, url);
  return url;
}

export const WATER_CYCLE_BEATS = Object.keys(RAW);
