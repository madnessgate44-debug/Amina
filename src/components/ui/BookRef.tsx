/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * A book reference carries its page span as two numbers joined by a hyphen
 * ("كتاب الوزارة ص. 10-18"). Inside a right-to-left paragraph the hyphen is a
 * neutral character, so the two number runs are laid out right to left and the
 * card reads "18-10" — the page span backwards, on every card in the library.
 *
 * Each span is wrapped in a left-to-right isolate: the numbers keep the order
 * they were written in, and the Arabic around them keeps its own direction.
 */

import React from 'react';

const PAGE_SPAN = /(\d+\s*[-–]\s*\d+)/g;
const IS_SPAN = /^\d+\s*[-–]\s*\d+$/;

export const BookRef: React.FC<{ text: string; className?: string }> = ({ text, className }) => (
  <span className={className}>
    {text.split(PAGE_SPAN).map((part, i) =>
      IS_SPAN.test(part) ? (
        <span key={i} dir="ltr" style={{ unicodeBidi: 'isolate' }}>
          {part}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    )}
  </span>
);
