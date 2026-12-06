# The sheet method

How a lesson page is made: one photographed sheet of paper with a crayon drawing on it, plus the blank plate it is revealed over. Written from the two sheets that exist (1-1 bones and muscles, 1-2 bone structure). Every number below is what the code actually does.

## What comes out

| file | what it is |
|---|---|
| `page.png`, `page.webp` | the finished sheet: paper, drawing, light |
| `plate.png`, `plate.webp` | the same sheet, blank, same size, same pass |
| `groups.json` | the named parts of the drawing in draw order |

**Deliver the plate as lossless PNG.** A lossy plate pushes the tracer's spill up badly (23% to 46.5% between the 1-1 and 1-2 plates). WebP is fine for the page; the plate must be PNG.

## Step 1 — the drawing, from the image model

One image call, on plain white, nothing else on the canvas. Fast tier is enough; 2K, aspect ratio matching the sheet (2:3 for 1024x1536 and 720x1080).

The prompt has five parts, in this order:

1. **What it is.** "Flat scan of a child's school science drawing on plain white paper, wax crayon and coloured pencil, a careful twelve-year-old's hand."
2. **Layout, top to bottom.** Say where each part sits and how big it is. "Across the top, a hand-lettered title in thick graphite pencil reading <the title>, with one short underline stroke beneath it."
3. **The colour roles.** Name them explicitly, because the model's palette is remapped anyway and the roles must be separable: bones in warm yellow crayon, the second-colour outlines and the organs in blue crayon, all lettering and arrows in graphite pencil.
4. **Every label, in quotes, spelled out.** The model gets French and Arabic lettering right when the words are given verbatim; it garbles anything it has to infer.
5. **The house rules.** "Everything filled with visible crayon scribble rather than flat fill, wobbly hand-drawn lines, uneven pressure, visible paper tooth. Plain white background, no border, no frame, no other objects."

Never ask for a table, a shadow or a paper edge in the drawing. Those are added in step 5, so the drawing stays a clean layer on white.

## Step 2 — key the drawing off its white

The model's white is not 255, so normalise first, then turn luminance into an ink layer.

```
white = 97th percentile of max(R,G,B)
rgb   = rgb * (255 / white)
ink   = clamp((1 - mean(rgb)/255 - 0.10) / 0.50, 0, 1) ** 0.85
```

`0.10` throws away the paper's own tone, `0.50` sets how fast pencil goes opaque, `0.85` keeps the crayon's tooth from going flat.

## Step 3 — map the model's colours onto the locked palette

The model returns its own bright palette (orange crayon, vivid blue). Remap by hue, not by eye:

```
sat  = (max - min) / max
blue = sat > 0.18 and 185 < hue < 285
warm = sat > 0.18 and (hue < 70 or hue > 330)
rest = graphite
```

| bucket | colour | hex |
|---|---|---|
| warm | wax yellow | `#d8ae55` |
| blue | wax blue | `#6391bb` |
| rest | graphite | `#4a4744` |

The yellow is deliberately a step deeper than the water-cycle sheet's `#e4c269`: pale yellow on cream paper washes out on a phone in daylight.

Crayon needs a fatter alpha than pencil, or the wax goes thin and grey. For the warm and blue buckets:

```
alpha = clamp(sat * 0.82 + ink * 0.45, 0, 1)
```

Pencil keeps plain `ink`. This is what makes the wax read as wax rather than as a tint.

## Step 4 — multiply the layer into the paper

```
page = paper * ((1 - alpha) + alpha * colour)
```

Multiplying, not pasting, is the whole trick: the paper's tooth and its slight unevenness survive under the wax, so the crayon sits *in* the sheet. A pasted layer looks printed on.

## Step 5 — the photograph pass

One pass, run twice on two inputs (paper with the drawing, paper alone), so page and plate cannot drift apart.

- Paper: flat fill `#e9e2d1` plus two noise fields (a fine tooth, a coarser fibre), then a small grain at the end.
- Light: one falloff field, built once and applied to both. For the flat look (1-2) that is a 1-2% gradient only; for the table look (1-1) it is a real falloff from the upper left, plus a wooden table, a torn sheet polygon, a homography so the sheet is photographed slightly off-square, and a soft shadow thrown down and to the right.
- **Feather the sheet's alpha.** Clipping the sheet to a hard edge leaves the paper's brightest pixels against the table and shows up as a bright rim line along the edges. Blur the warped alpha by ~1.6px and compose with it; the paper then meets whatever is behind it with no line.
- If the sheet is photographed on a table, let it fill the frame. A wide dark border reads as a poster, not a sheet on a desk.

## Step 6 — the paper gap between groups

The pipeline draws groups one after another, so two parts that touch in the raster merge into one group and get drawn at the wrong moment. Where the drawing has something inside something else (brain in skull, heart and lungs in ribs), the gap has to be in the drawing.

It is not painted on afterwards. Generate, look, and if any two parts touch, run the image call again with the gap written into the prompt in those words: *"a WIDE band of bare white paper all around it, at least as wide as a pencil, so it never touches the ribs"*. The second pass on 1-2 has real paper between the organs and the bones and the drawing order works.

## Step 7 — groups.json

Ordered list, in the order a hand draws them, with names in the lesson's language, an ink-pixel count, and a rough region in page pixels. The drawing is one raster layer, so there are no stroke lists: the geometry is `page.png` and the tracer reads it from there. The group list exists so the pipeline never has to guess what the parts are from the pixels.

## Sizes and constants

| | 1-1 | 1-2 |
|---|---|---|
| sheet | 1024x1536 | 720x1080 |
| drawing inset | 3% | 2% |
| background | table, torn sheet, shadow | flat paper, no shadow |

Ink thresholds, palette hexes and the alpha formula are the same on both.
