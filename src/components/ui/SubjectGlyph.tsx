/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Vector stand-in for the emoji subject icons in the curriculum data. Emoji depend on the
 * device font; a vector icon renders the same everywhere. Unknown values fall back to a book.
 */
import React from 'react';
import { BookOpen, Calculator, Atom, FlaskConical, Languages, Globe2, Monitor, Landmark, PenTool, Sprout, Home, Library, Croissant } from 'lucide-react';

const MAP: Record<string, React.ElementType> = {
  '📚': Library, '📖': BookOpen, '📐': Calculator, '🔢': Calculator, '🔬': Atom, '🧪': FlaskConical,
  '🥐': Croissant, '🇬🇧': Languages, '🌍': Globe2, '💻': Monitor, '🕌': Landmark, '✒️': PenTool, '🌱': Sprout, '🏠': Home,
};
export const SubjectGlyph: React.FC<{ icon?: string; className?: string }> = ({ icon, className = 'w-4 h-4' }) => {
  const I = (icon && MAP[icon]) || BookOpen;
  return <I className={className} aria-hidden />;
};
