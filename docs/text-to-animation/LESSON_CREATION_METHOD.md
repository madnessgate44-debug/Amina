# LESSON_CREATION_METHOD v3.1

v3.1 = LESSON_CREATION_METHOD_v3.md (including its section 5 prompt templates) plus:

1. Generator: GENERATOR_PROMPT.md outputs only manifest JSON. Never free text.
2. Gate: run `python3 validate_lesson.py lesson.json --previous previous.json` and regenerate on any ERROR. After voice rendering, add `--audio-dir` and set audio_status "rendered".
3. Choose display methods by the idea (EXPLANATION_METHODS.md). Chain methods for each example. No real-prop photo as the way to show a number. Prop differs from the previous lesson.
4. Source: lesson page range plus topic label per scene; extension content flagged with a note.
5. Look: Noor from noor-canonical-light.png (light warm-olive, Egyptian with an Egyptian-Italian or Egyptian-French look); the pose bank in /downloads/out3 is the current one. In the app, crop 1.05 anchored left to hide the chair sliver.
6. Corrections log: LESSONS_AND_CORRECTIONS.md. Zero money.
