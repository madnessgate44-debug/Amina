# Animation asset inventory

Generated from the actual files in this branch (`review/animation-media-package`, based on main 8753393 = PR #219 merge). Numbers for videos, SVGs, PNGs and audio were read from the files by ffprobe and PIL, not typed by hand. Raw ffprobe JSON: `metadata/ffprobe/`. File hashes: `metadata/SHA256SUMS.txt`.

Scope rule (Ahmad): all animations EXCEPT Mademoiselle Noor's character animation. Nothing in this package animates, re-exports or replaces the character. Where a video shows Noor it is her existing flat portrait image used as an overlay, noted in the last column.

## 1. Videos (7)

| Package path | Format | Resolution | Duration / fps / frames | Audio | Size | Original path | Used by | Status | Noor involvement |
|---|---|---|---|---|---|---|---|---|---|
| `chatgpt-home/review/animation-package/videos/sci-g5t2-l1.mp4` | MP4 h264 | 540x960 | 87.70 s, 20.0 fps, 1753 frames | yes (aac) | 2,321,070 B (2.21 MB) | public/lessons/sci-g5t2-l1.mp4 (committed on main) | Home hero button -> LessonPlayer (src/components/home/HomeScreen.tsx:1095) | complete (pilot, placeholder local Piper voice) | Contains a STATIC Noor portrait image overlay (flat PNG, not animated). No character animation. |
| `chatgpt-home/review/animation-package/videos/noor-app-walkthrough.mp4` | MP4 h264 | 390x844 | 34.60 s, 25.0 fps, 865 frames | no | 496,217 B (484.6 KB) | /downloads/noor-app-walkthrough.mp4 (local screen recording of the app, not in repo before this PR) | Not used by the app; review recording of the app journey | complete (review recording) | App screens show Noor as static portraits/UI. No character animation produced. |
| `chatgpt-home/review/animation-package/videos/feed-1-quick-lesson.mp4` | MP4 h264 | 540x960 | 22.70 s, 20.0 fps, 453 frames | yes (aac) | 579,369 B (565.8 KB) | /downloads/feed-1-quick-lesson.mp4 (pipeline agent output, not in repo before this PR) | Not wired into the app (no src reference). Feed clip sample | experimental | Static Noor portrait overlay only. No character animation. |
| `chatgpt-home/review/animation-package/videos/feed-2-didyouknow.mp4` | MP4 h264 | 540x960 | 14.50 s, 20.0 fps, 289 frames | yes (aac) | 374,163 B (365.4 KB) | /downloads/feed-2-didyouknow.mp4 (pipeline agent output, not in repo before this PR) | Not wired into the app. Feed clip sample | experimental | Static Noor portrait overlay only. |
| `chatgpt-home/review/animation-package/videos/feed-3-recap.mp4` | MP4 h264 | 540x960 | 12.00 s, 20.0 fps, 239 frames | yes (aac) | 431,025 B (420.9 KB) | /downloads/feed-3-recap.mp4 (pipeline agent output, not in repo before this PR) | Not wired into the app. Feed clip sample | experimental | Static Noor portrait overlay only. |
| `chatgpt-home/review/animation-package/videos/noor-lesson-transitions.mp4` | MP4 h264 | 390x844 | 23.47 s, 30.0 fps, 704 frames | no | 1,020,123 B (996.2 KB) | /downloads/noor-lesson-transitions.mp4 (screen recording of the lesson-slice screen transitions, not in repo before this PR) | Review recording of screen transitions (Ahmad rated transitions 3/10) | in progress, known weak | App UI with static Noor portrait. No character animation produced. |
| `chatgpt-home/review/animation-package/videos/photosynthesis_animation.mp4` | MP4 h264 | 960x600 | 9.00 s, 2.0 fps, 18 frames | no | 54,981 B (53.7 KB) | public/media/science/photosynthesis_animation.mp4 (committed) | mediaCatalog id 'sci_photosynthesis_animation' (src/data/media/mediaCatalog.ts:1272) -> ReelMedia in the Feed | complete (low frame rate, 2 fps, 9 s) | No Noor. |

Subtitles: `subtitles/sci-g5t2-l1.srt` (original path `public/lessons/sci-g5t2-l1.srt`, byte-identical to the pipeline agent's captions file). The other videos have no caption file.

Frames (beginning / middle / end) are in `contact-sheets/frames/`. One 8-frame contact sheet per video is in `contact-sheets/<video>_contact-sheet.png`, made with ffmpeg from the copied video in this package. The pipeline agent's own contact sheets are `contact-sheets/noor-lesson-contact-sheet.png` and `contact-sheets/noor-feed-clips-contact-sheet.png`.

## 2. Educational diagrams, SVG (99 files, 0 not referenced by name in the catalog, 0 animated)

Honest note: none of the SVG files contains SMIL, CSS animation or script. They are static diagrams. The animated educational media are the videos above, the React/SVG MuscleLessonAnimation (ElbowDiagram), the canvas feed visuals and the scene engine.

| Path | Format | Dimensions | Duration / fps | Size | Used by | Status | Notes | Noor character animation? |
|---|---|---|---|---|---|---|---|---|
| `public/media/arabic/i_can_story.svg` | SVG | 960x600 viewBox | n/a | 2,928 B (2.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/arabic/nile_lifeline.svg` | SVG | 960x600 viewBox | n/a | 4,726 B (4.6 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/arabic/nominal_sentence.svg` | SVG | 960x600 viewBox | n/a | 2,680 B (2.6 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/arabic/service_to_home.svg` | SVG | 960x600 viewBox | n/a | 3,676 B (3.6 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/arabic/true_beauty.svg` | SVG | 960x600 viewBox | n/a | 3,215 B (3.1 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/calligraphy/alif_naskh_ruqaa.svg` | SVG | 960x600 viewBox | n/a | 4,083 B (4.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/english/elephantine_ecotourism.svg` | SVG | 960x600 viewBox | n/a | 3,114 B (3.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/english/generous_apple_tree.svg` | SVG | 960x600 viewBox | n/a | 3,272 B (3.2 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/academic_citation_honesty.svg` | SVG | 960x600 viewBox | n/a | 2,958 B (2.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/computer_accessories.svg` | SVG | 960x600 viewBox | n/a | 3,779 B (3.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/copyright_creative_commons.svg` | SVG | 960x600 viewBox | n/a | 3,015 B (2.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/data_protection.svg` | SVG | 960x600 viewBox | n/a | 4,670 B (4.6 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/digital_file_management.svg` | SVG | 960x600 viewBox | n/a | 2,938 B (2.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/excel_formula_safety.svg` | SVG | 960x600 viewBox | n/a | 4,027 B (3.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/facts_vs_opinions.svg` | SVG | 960x600 viewBox | n/a | 3,459 B (3.4 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/internet_vs_intranet.svg` | SVG | 960x600 viewBox | n/a | 3,204 B (3.1 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/iot_assistive_technology.svg` | SVG | 960x600 viewBox | n/a | 3,127 B (3.1 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/password_mfa_security.svg` | SVG | 960x600 viewBox | n/a | 2,864 B (2.8 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/scam_detection_reporting.svg` | SVG | 960x600 viewBox | n/a | 2,951 B (2.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/ict/technical_troubleshooting.svg` | SVG | 960x600 viewBox | n/a | 3,105 B (3.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/islamic/names_of_allah.svg` | SVG | 960x600 viewBox | n/a | 3,808 B (3.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/islamic/prayer_conditions.svg` | SVG | 960x600 viewBox | n/a | 6,376 B (6.2 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/language/french_indefinite_articles.svg` | SVG | 960x600 viewBox | n/a | 2,413 B (2.4 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/language/french_possessives.svg` | SVG | 960x600 viewBox | n/a | 2,460 B (2.4 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/language/french_school_preferences.svg` | SVG | 960x600 viewBox | n/a | 2,382 B (2.3 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/language/french_self_introduction.svg` | SVG | 960x600 viewBox | n/a | 2,441 B (2.4 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/language/greetings_scene.svg` | SVG | 960x600 viewBox | n/a | 3,227 B (3.2 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/area_model_decimals.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/area_model_division.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/area_model_multiplication.svg` | SVG | 960x600 viewBox | n/a | 3,000 B (2.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/area_model_multiplication_two_digit.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/column_multiplication.svg` | SVG | 960x600 viewBox | n/a | 3,745 B (3.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/compare_decimals.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/compose_decompose_decimals.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_comparison_zero_padding.svg` | SVG | 960x600 viewBox | n/a | 3,263 B (3.2 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_divided_by_decimal.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_divided_by_whole.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_expanded_form.svg` | SVG | 960x600 viewBox | n/a | 4,099 B (4.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_hundredths_product.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_number_line.svg` | SVG | 960x420 viewBox | n/a | 3,362 B (3.3 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_place_thousandths.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_powers_of_ten.svg` | SVG | 960x600 viewBox | n/a | 2,590 B (2.5 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_thousandths.svg` | SVG | 960x600 viewBox | n/a | 3,443 B (3.4 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_thousandths_product.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_times_whole.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_word_problem.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/decimal_zero_completion.svg` | SVG | 960x600 viewBox | n/a | 2,339 B (2.3 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/distributive_property.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/divide_powers_of_ten.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/division_multiplication_link.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/equation_scale.svg` | SVG | 960x600 viewBox | n/a | 3,534 B (3.5 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/equivalent_fractions_rule.svg` | SVG | 960x600 viewBox | n/a | 3,077 B (3.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/estimate_decimal_difference.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/estimate_decimal_sum.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/estimate_quotients.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/expressions_equations_variables.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/factor_tree.svg` | SVG | 960x600 viewBox | n/a | 2,917 B (2.8 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/factors_or_multiples.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/gcd_venn.svg` | SVG | 960x600 viewBox | n/a | 3,060 B (3.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/greatest_common_factor.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/grouping_symbols.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/identify_multiples.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/lcm_multiples.svg` | SVG | 960x600 viewBox | n/a | 3,789 B (3.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/least_common_multiple.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/metric_decimals.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/metric_powers_of_ten.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/model_decimal_addition.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/multi_digit_multiplication.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/multi_step_decimal_problem.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/multi_step_problem.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/multiplication_word_problem.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/multiply_powers_of_ten.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/number_patterns.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/number_story.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/numerical_expressions_order.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/order_of_operations.svg` | SVG | 960x600 viewBox | n/a | 3,221 B (3.1 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/place_value_chart.svg` | SVG | 960x600 viewBox | n/a | 3,474 B (3.4 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/place_value_shift.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/powers_of_ten_pattern.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/prime_factor_tree.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/round_decimals.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/rounding_number_line.svg` | SVG | 960x600 viewBox | n/a | 3,313 B (3.2 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/standard_division_algorithm.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/subtract_decimals.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/subtract_thousandths.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/tenths_times_tenths.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/two_digit_multiplication_algorithm.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/variable_equations.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/math/write_expressions.svg` | SVG | 960x600 viewBox | n/a | 2,093 B (2.0 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/science/coral_bleaching.svg` | SVG | 960x600 viewBox | n/a | 3,594 B (3.5 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/science/energy_cycle.svg` | SVG | 960x600 viewBox | n/a | 4,439 B (4.3 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/science/food_chain.svg` | SVG | 960x600 viewBox | n/a | 4,848 B (4.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/science/particle_movement_states.svg` | SVG | 960x600 viewBox | n/a | 3,801 B (3.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/science/photosynthese_fr.svg` | SVG | 960x600 viewBox | n/a | 3,984 B (3.9 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/science/photosynthesis.svg` | SVG | 960x600 viewBox | n/a | 5,557 B (5.4 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/science/states_of_matter.svg` | SVG | 960x600 viewBox | n/a | 3,673 B (3.6 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/social/egypt_landforms.svg` | SVG | 960x600 viewBox | n/a | 2,809 B (2.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/social/egypt_location.svg` | SVG | 960x600 viewBox | n/a | 2,918 B (2.8 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |
| `public/media/social/water_resources.svg` | SVG | 960x600 viewBox | n/a | 4,764 B (4.7 KB) | referenced in src/data/media/mediaCatalog.ts, shown by ReelMedia / lesson media | complete (static) | static, no SMIL/CSS animation | no |

The repo also has `media-src/` with byte-identical copies of these 99 SVGs (checked with cmp); it is not duplicated in this package.

## 3. Illustrations and backdrops (PNG)

| Path | Format | Dimensions | Duration / fps | Size | Used by | Status | Notes | Noor character animation? |
|---|---|---|---|---|---|---|---|---|
| `public/media/science/photosynthesis_animation_poster.png` | PNG | 960x600 | n/a | 55,278 B (54.0 KB) | poster for sci_photosynthesis_animation | complete | static | no |
| `public/media/science/photosynthesis.png` | PNG | 960x600 | n/a | 55,631 B (54.3 KB) | illustration / backdrop | complete | static | no |
| `public/media/math/decimal_number_line.png` | PNG | 960x420 | n/a | 15,477 B (15.1 KB) | illustration / backdrop | complete | static | no |
| `public/media/language/greetings_scene.png` | PNG | 960x600 | n/a | 26,483 B (25.9 KB) | illustration / backdrop | complete | static | no |
| `public/design/lesson-hero.png` | PNG | 636x226 | n/a | 142,897 B (139.5 KB) | illustration / backdrop | complete | static | no |
| `public/design/night-sky.png` | PNG | 780x540 | n/a | 292,895 B (286.0 KB) | illustration / backdrop | complete | static | no |

## 4. Audio

| Path | Format | Dimensions | Duration / fps | Size | Used by | Status | Notes | Noor character animation? |
|---|---|---|---|---|---|---|---|---|
| `public/media/audio/fr_salutations_fr.mp3` | MP3 | n/a | 6.3 s | 27,092 B (26.5 KB) | mediaCatalog audio narration for lesson media | complete | n/a | no |
| `public/media/audio/math_decimals_ar.mp3` | MP3 | n/a | 10.0 s | 65,180 B (63.7 KB) | mediaCatalog audio narration for lesson media | complete | n/a | no |
| `public/media/audio/sci_photosynthesis_ar.mp3` | MP3 | n/a | 13.8 s | 89,444 B (87.3 KB) | mediaCatalog audio narration for lesson media | complete | n/a | no |

## 5. Interactive / code-driven animations (source in `source/`)

| Animation | Source path | Kind | Used by | Status | Noor involvement |
|---|---|---|---|---|---|
| ElbowDiagram | src/components/animations/ElbowDiagram.tsx | React SVG, geometry driven by a bend angle | MuscleLessonAnimation, NoorTeacherLesson, ConceptC | complete | none |
| MuscleLessonAnimation | src/components/animations/MuscleLessonAnimation.tsx | React, 6 timed steps, slider, optional TTS | LessonStudyModal ("Explication animée", lesson off_scifr_2026_u1_l1), NoorSessionScreen | complete for this one lesson | renders the existing NourCharacter in a corner (imported, NOT in package) |
| LessonPlayer | src/components/lesson/LessonPlayer.tsx | HTML video + SRT captions + quiz handoff | HomeScreen hero button | complete (pilot) | static portrait image |
| Feed (FeedScreen, ReelCard, ReelMedia, PlayCard, TreasureHuntCard, ProgressBand) | src/components/feed/ | CSS keyframe motion + media playback | Feed tab | complete, partly weak | ReelCard imports NourCharacter (not included) |
| ReelVisual, reelVisual, reelVisualCanvas | src/components/feed/ReelVisual.tsx, src/services/reels/ | HTML canvas drawing of concept visuals | Feed reels | complete | none |
| Scene engine | src/services/noorScene/*, src/components/session/NoorSceneBoard.tsx, src/dev/sceneFixture.tsx, scene-fixture.html | pure state-at-time evaluation of scene objects | NoorSceneBoard | experimental | generic objects, no character |
| Session lessons | src/components/session/Noor{Teacher,Passage,Multiples,Explain}Lesson.tsx | React lessons with CSS keyframes and ElbowDiagram | session screens | complete | these files do not render the character |
| Splash | src/components/splash/SplashScreen.tsx | image + fade | app start | complete | the splash PNGs contain character art and are NOT included |
| Screen transitions / shell | src/components/layout/AppShell.tsx | tab switching | all screens | in progress, weak (Ahmad: 3/10) | none |
| CSS keyframes (feedRise, feedWord, feedFade, feedPop, feedTile, feedShake, feedCorrect, feedConfetti, feedXp) | animations/index.css.feed-keyframes.css (excerpt of src/index.css lines 214-235) | CSS | feedback animations in Feed | complete | the separate character-talk keyframe is excluded |
| Media scripts | animations/build_animation_frames.py, animations/build-media.sh | build tooling | media production | complete | none |
| Motion Canvas generic test | animations/motion-canvas-generic-test/ | Node project, CPU render of generic shapes | none (experiment) | experimental | its README says no Noor assets |
| Motion system doc | animations/NOOR_MOTION_SYSTEM.md | design doc from the pipeline agent | reference | n/a | read it for the character-motion policy |

Lottie: none found. WebM: none. GIF: none.

## 6. Interactive screenshots (real captures)

Taken with Playwright + Chrome against the built app (`dist/`, the PR #219 head build), student name "Test", language FR, Dec 2 2026. Two viewports: 390x844 (mobile emulation) and 1365x900 (desktop). The viewport is in each file name.

| State | Files (replace VIEWPORT with 390x844 or 1365x900) |
|---|---|
| Lesson player, start (about 4 s) | screenshots/lessonplayer-initial-VIEWPORT-fr.png |
| Lesson player, mid (seek to 40 s) | screenshots/lessonplayer-mid-VIEWPORT-fr.png |
| Lesson player, quiz handoff (seek to 77.2 s) | screenshots/lessonplayer-handoff-VIEWPORT-fr.png |
| Muscle animation steps 1, 2, 3 (slider visible), final | screenshots/muscle-animation-step1-initial-VIEWPORT-fr.png, ...step2-..., ...step3-..., muscle-animation-final-VIEWPORT-fr.png |
| Feed initial and scrolled | screenshots/state-feed-initial-VIEWPORT-fr.png, state-feed-scrolled-VIEWPORT-fr.png |
| Library index and study modal (the route to the muscle animation) | screenshots/state-library-science-index-VIEWPORT-fr.png, state-lesson-study-modal-VIEWPORT-fr.png |

Earlier captures, 390x844 only, taken earlier today in a previous pass and not re-taken: `screenshots/v2-*-{fr,ar,en}.png` (home, feed, learn, profile, quiz, empty, error, loading), `lesson-fr-play.png`, `lesson-fr-handoff.png`, `lesson-ar-play.png`. 3-language contact sheets: `contact-sheets/v2-contact-{fr,ar,en}.png`.

Render limits: the muscle animation steps auto-advance on a timer, so each capture is a moment in a running animation, not a hand-triggered state. I did not drag the slider in the final captures. The desktop captures show the phone-first layout in a wider window. Headless Chrome has no real audio. The interactive states were captured in FR only; AR and EN exist only for the earlier 390x844 screens.

## 7. Excluded on purpose, and not uploaded

Excluded under the scope rule (Noor character animation / character art): `public/noor/*.webp`, `public/noor/cut/*.png` (existing artwork), `public/noor-audio-proto/*.wav` (character voice prototypes), `public/design/splash-*.png` (character art), the old local files `noor_motion_{fr,ar}{,_v2}.mp4` and their sheets (character motion experiments), `NourCharacter.tsx`, `NoorSummon.tsx`, `NoorSpeechBubble.tsx`, and the character-talk CSS keyframe.

Exists only on the pipeline agent's side and was NOT uploaded: the pilot lesson's scene images and narration source files that the manifest lists (`metadata/noor-lesson-manifest.json`, scene `visual` fields). They were not handed over. The rendered MP4 already contains them.

No file exceeded GitHub's size limit.
