/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * THE SEAM. The app asks for the lesson renderer here, and this is the only line that
 * decides which one it gets.
 *
 * The night renderer on main (`src/dev/cycle.tsx`) is the one that plays the water-cycle
 * look. It exports `LessonRenderer` with the props the app already passes:
 *
 *   <LessonRenderer plan={plan} audioBase="/lessons/<id>/audio/" autoplay onEnd={fn} />
 *
 *   - plan: the lesson as plain JSON (beats + pages), nothing imported
 *   - audioBase: prefix joined with each beat's audio file name; omit for a silent lesson
 *   - autoplay: it drives its own clock and narration
 *   - onEnd: called once at the last frame
 *   - it renders one relatively-positioned div that fills its parent; no page, root or route
 *
 * If the renderer is ever moved, this file is the whole change.
 *
 * Imported relatively on purpose: this repo's '@' alias resolves to the repository root, so
 * '@/dev/cycle' would point at <root>/dev/cycle and not at src/dev/cycle. '../../dev/cycle' is the
 * same module and cannot break if the alias moves.
 */
export { LessonRenderer } from '../../dev/cycle';
export type { LessonRendererProps } from '../../dev/cycle';
