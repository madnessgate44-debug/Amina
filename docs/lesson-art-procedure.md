# Procedure: producing a lesson drawing

Standing steps. Update here, not in a chat message.

1. Prompt: the style block in PROMPTS.md (crayon/pencil hand, thin wobbly near-black outline, flat
   muted fills, one tone per thing, no text, plain white paper with a margin all round), plus the
   lines for whatever the drawing has to teach.
2. Call: `tools image create --model-mode smart --image-size 1K --aspect-ratio <ratio>` and, when
   the composition has three or more figures, `--timeout 300`.
   Three figures is a heavy render and the default request timeout is shorter than the render: the
   teachers prompt failed three times on a gateway network timeout and went through first try with
   the longer timeout. Nothing was generated on the failed attempts.
3. Key: `python3 key_white.py <raw> <out>` (darkness + chroma key, composites any incoming alpha
   onto white first).
4. Crop to spec: sun square, the rest 4:3. Crop from the bottom or pad with transparency as the
   subject allows; never leave a rectangle of background.
5. Check: view the drawing at 370 px on #e8e2d1, not only at full size, and measure the darkest
   0.5% against the page ink #222a2c. If a pencil, a book or a face stops reading at 370, the
   drawing is wrong.
6. Record: exact prompt, settings, calls spent, measurements, and what is still imperfect in
   VERSIONS.md.
