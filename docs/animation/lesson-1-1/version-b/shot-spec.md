# Lesson 1-1 « Les os et les muscles » — Version B — shot spec

Source of truth: `docs/noor-teaching-and-animation-rules.md` **v2.0 · 3 December 2026**.
Fields follow block A; the integration fields required by block D4 are in §3.
Canvas 1080×1920 · 25 fps · 750 frames · **30.000 s**.

Shot edges are frame-aligned: every `tc` × 25 is an integer, so no frame is blended
between two shots. `dur` stays inside the 2.5–5.0 s window of block A.

## 1. Shot table — block A fields

| shot | tc_in | tc_out | dur | question (one per shot) | mechanism | camera | noor_state | transition |
|---:|---:|---:|---:|---|---|---|---|---|
| 1 | 0.00 | 4.00 | 4.00 | إيه اللي بيحصل في دراعك لما تثنيه؟ | recall | static | talking | fade_300 |
| 2 | 4.00 | 8.00 | 4.00 | إيه أول حاجة بتتحرك لما تجيب إيدك ناحية كتفك؟ | sequence | push_in | listening | cut |
| 3 | 8.00 | 12.40 | 4.40 | العضلة اللي قدام عضمك بتعمل إيه؟ | anatomy | push_in | listening | reveal_850 |
| 4 | 12.40 | 16.80 | 4.40 | والعضلة اللي ورا بتعمل إيه في نفس الوقت؟ | anatomy | pull_out | listening | cut |
| 5 | 16.80 | 21.20 | 4.40 | العضلة بتزق العضم ولا بتشدّه؟ | sequence | pan_x | listening | cut |
| 6 | 21.20 | 25.60 | 4.40 | ليه العضلتين بيتبادلوا الدور عند الكوع؟ | sequence | push_in | listening | cut |
| 7 | 25.60 | 30.00 | 4.40 | وأنت، أنهي عضلة بتشتغل لما تبسط دراعك؟ | recall | static | talking | fade_300 |

## 2. Script, text reference, highlight, scene, action

`script_fr` is Noor teaching in her own words: 8–14 words, second person, one concrete
example or comparison per shot. Nothing is copied from the textbook.

| shot | script_fr (words) | text_ref_fr | text_ref_ar | hl (word · start–end ms) |
|---:|---|---|---|---|
| 1 | « Tu as déjà plié ton bras jusqu'à le sentir tout dur ? » (11) | Les mouvements de ton bras | حركة ذراعك عندما تثنيه | `bras` · 1895–2205 |
| 2 | « Quand tu ramènes la main vers l'épaule, le coude fait tout le travail. » (13) | Le bras se plie au niveau du coude | الذراع ينثني عند مستوى الكوع | `coude` · 6442–6704 |
| 3 | « Tu sens le muscle devant ton os durcir et gonfler : c'est lui qui travaille. » (14) | Le muscle fléchisseur se contracte et devient ferme | العضلة المثنية تنقبض وتصبح صلبة | `muscle` · 9164–9436 |
| 4 | « Derrière ton bras, l'autre muscle s'allonge et se repose, comme un élastique détendu. » (13) | Le muscle extenseur se relâche pendant la flexion | العضلة الباسطة ترتخي أثناء الثني | `muscle` · 13919–14212 |
| 5 | « Tes muscles ne poussent jamais l'os : ils le tirent, comme tu tires une corde. » (14) | Les muscles tirent sur les os | العضلات تشد العظام | `tirent` · 19321–19593 |
| 6 | « Autour de ton coude, les deux échangent leur rôle : c'est une articulation. » (12) | Le coude est une articulation du bras | الكوع مفصل في الذراع | `articulation` · 25034–25350 |
| 7 | « Et si tu tends le bras, lequel des deux muscles travaille, à ton avis ? » (14) | Quand tu tends le bras, quel muscle travaille | عندما تبسط ذراعك، أي عضلة تعمل | `tends` · 26764–27036 · `travaille` · 28664–28936 |

| shot | scene (one sentence — no word from the textbook) | action (the one thing that moves) |
|---:|---|---|
| 1 | An arm hangs at rest inside the card and one pale ring opens once around the elbow. | Noor's head (a single nod). The elbow ring opens once; nothing else moves. |
| 2 | The forearm swings up toward the shoulder and the whole bend happens at one single point. | The forearm, 0°→112°. The two bellies are read-outs of that one angle, not two movers. |
| 3 | The camera moves in on the front belly and it piles itself up into a short fat mass beside the bone. | The front belly, 44→74 px wide and 146→100 px long, while the elbow closes 112°→124°. Camera pushes in. |
| 4 | The camera pulls back so both bellies are in the frame, and a thin bracket grows down the back one. | The measuring bracket, drawn top-to-bottom in 700 ms. The arm is held perfectly still. |
| 5 | A blunt arrow shoves the forearm and nothing budges; a hooked arrow then runs up the front belly and the forearm follows it up. | A: the push arrow only (compresses 40 px, bone static). B: the pull arrow travels and the forearm follows it, 100°→126°. |
| 6 | The forearm swings all the way down while a bright ring hops from the front belly to the back one. | The forearm, 126°→0°. The halo hands off front→back at mid-travel; the ring lands on the pivot. |
| 7 | The arm hangs open, both bellies the same size, and a ring opens out of the elbow and dissolves. | Noor's head. The elbow ring opens once; both bellies settle to one neutral size. |

## 3. Integration contract (block D4)

| shot | concept_id | kb_ref (teacher guide 1-1, app-authored) | text_span | hl_words | t_start–t_end ms | scene_id |
|---:|---|---|---|---|---|---|
| 1 | `1-1.observation` | `workedExampleFr`: « Plie lentement ton coude sans forcer. Touche doucement l'avant du bras : le muscle devient plus ferme. » | Les mouvements de ton bras | bras | 0–4000 | `1-1B-s1-question` |
| 2 | `1-1.flexion` | `explanationFr`: « Le bras bouge grâce à des muscles qui travaillent ensemble. » | Le bras se plie au niveau du coude | coude | 4000–8000 | `1-1B-s2-flexion` |
| 3 | `1-1.flexor-contraction` | `explanationFr`: « le muscle fléchisseur situé à l'avant du bras se contracte et devient plus ferme » | Le muscle fléchisseur se contracte et devient ferme | muscle | 8000–12400 | `1-1B-s3-front-belly` |
| 4 | `1-1.extensor-relaxation` | `explanationFr`: « tandis que le muscle extenseur situé à l'arrière se relâche » | Le muscle extenseur se relâche pendant la flexion | muscle | 12400–16800 | `1-1B-s4-back-belly` |
| 5 | `1-1.traction-not-push` | `explanationFr`: « Les muscles tirent sur les os pour produire le mouvement ; ils ne poussent pas les os. » + `misconceptionDiagnosisFr`: « Les muscles poussent les os. » | Les muscles tirent sur les os | tirent | 16800–21200 | `1-1B-s5-pull-not-push` |
| 6 | `1-1.articulation` | `explanationFr`: « Quand tu tends le bras, leurs rôles s'inversent […] Le coude est une articulation. » | Le coude est une articulation du bras | articulation | 21200–25600 | `1-1B-s6-role-swap` |
| 7 | `1-1.recall` | `masteryCheckFr`: « Décris les actions des deux muscles lorsque le bras se plie. » | Quand tu tends le bras, quel muscle travaille | tends, travaille | 25600–30000 | `1-1B-s7-recall` |

## 4. Where Version B departs from block D's v2 shot list

1. **Second person in all seven lines.** v2 lines 3–6 have no addressee (« Celle devant
   devient courte… », « Et celle derrière… », « Les muscles ne poussent pas… », « les deux
   échangent leur rôle »). Block A requires `script_fr` to use the second person, so all
   seven are rewritten around `tu / ton / tes`.
2. **Shot 2's question now matches its mechanism.** v2 asked « مين بيتحرك الأول؟ » (who moves
   first) over a line that says « deux choses arrivent en même temps », so the shot had no
   answer. The question now asks what moves first when the hand comes to the shoulder, and
   the scene answers it (the forearm; the bellies only follow).
3. **Shots 3–4 keep `anatomy` but change framing; shot 6 carries the swap as `sequence`.**
   Block F forbids the same form twice in a row with the same layout. v2 framed 3, 4 and 6
   identically. Here 3 is a cutaway push-in on the front belly, 4 is a pull-out that shows
   both bellies with a length bracket, and 6 is a whole-arm sweep with a halo hand-off — so
   no two consecutive shots repeat a form *and* a layout.

## 5. Acceptance walk-through (block E)

| # | requirement | how this build satisfies it |
|---:|---|---|
| 1 | no line copied from the textbook | `script_fr` is Noor's own phrasing; each line has a `kb_ref` to the app-authored teacher guide, not to the book text. |
| 2 | the scene does not draw the word | Difference Test in §2: the scene descriptions contain no word from `text_ref_*`; every scene carries a non-book element (a ring, a bracket, a rope-like arrow, a push that fails). |
| 3 | understandable muted | shape carries the teaching: the front belly gets short and fat while the back one gets long and thin, the arm moves only at one point, and the push visibly does nothing. No colour-only signal. |
| 4 | highlight synchronised, text not baked in | no letters, numbers or captions exist in the scene (verified); the band y 1560–1700 is empty in all 750 frames; the highlight map is delivered in `render.md`. |
| 5 | one primary mover, no overshoot | one mover per shot (see §2 `action`); every easing is `cubic-bezier` with no overshoot segment; no instructional object bounces. |
| 6 | block B palette only, no `transition: all` | exactly the eight palette hex values are present in `scene.html`; there is no `@keyframes`, no CSS `transition` and no CSS `animation` at all — motion is 100 % JS. |
| 7 | no fake lip-sync, no distorted face | one static open-mouth state for `talking`, one closed state for `listening`; no viseme sequence is implied; the face is only ever rotated as a whole. |
| 8 | compulsory content present | flexion, paired contraction/relaxation, muscle pulls the bone, elbow is an articulation — one shot each. |

## 6. Open items (stated, not hidden)

- **`text_ref_fr` is not yet a verbatim excerpt.** Block A asks for a 5–8 word span from the
  printed book (pp. 6–7). The spans above are 5–8 words in textbook register, written from the
  verified lesson map; they still have to be diffed against the printed page before the text
  layer is authored. They are marked provisional here on purpose.
- **The highlight times are placeholders.** No voice track exists for this build, so the ms
  values come from a declared uniform pacing model (start `tc_in + 0.35 s`, one slot per word,
  end `tc_out − 0.25 s`). They must be replaced by forced-alignment output of the real track;
  the schema and the ±100 ms consumption contract in `render.md` do not change.
