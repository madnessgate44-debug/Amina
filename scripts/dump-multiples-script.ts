import { buildCatalog } from '../src/services/lessons/lessonCatalog';
import { multiplesScriptFr, toSpokenFr } from '../src/services/lessons/multiplesScript';
const out: Record<string, Record<string, string>> = {};
for (const l of buildCatalog('fr')) if (l.multiples && !l.rtl) out[l.id] = Object.fromEntries(Object.entries(multiplesScriptFr(l.multiples)).map(([k, v]) => [k, toSpokenFr(v)]));
console.log(JSON.stringify(out, null, 1));
