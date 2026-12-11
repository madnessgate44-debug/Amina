# Validation (run before commit)

Script run over the whole package; output saved here on 2026-12-02.
- Every mp4 and mp3 decoded fully with ffmpeg with no errors. Every PNG opened and loaded. Every SVG parsed as XML. Every JSON parsed.
- Every repo path named in the two inventory files exists in the repo. Every package path named exists in the package.
- Video metadata in the inventory was read by ffprobe from the copied files (raw JSON in metadata/ffprobe/).
- Contact sheets: tiles were compared against frames re-extracted from the copied video at the same times. Mean absolute pixel difference was under 3 for every sheet (the walkthrough sheet was rebuilt with explicit timestamps after its first tile mismatched, then compared at 0).
- Noor character animation: no old noor_motion_* videos, no public/noor/* artwork, no splash art, no NourCharacter component in the package. Files whose names contain "noor" are the lesson videos and recordings (flat portrait overlay only), the scene engine (generic objects), session lesson components, the motion doc and the manifest.
