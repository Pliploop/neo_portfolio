import React, { useEffect, useRef, useState } from 'react';
import { useCssColors } from '../hooks/useCssColors';
import { useMotion } from '../hooks/useMotion';
import { leftLines } from './mathLayout';
import { useInView } from '../hooks/useInView';

// mathglyph (pinned 0.7.1): monospace text whose letters swap to math glyphs under the pointer.
// Used sparingly, on text that is already monospace, plain at rest.

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';
const CALM_SPEED = 0.6;
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';

const rgb = ([r, g, b], a = 1) => `rgba(${r}, ${g}, ${b}, ${a})`;

// mathglyph reads prefers-reduced-motion once, at mount, and then freezes entirely. The site treats
// reduced motion as "calm" (slower) and offers its own pause button instead, so while mounting we
// answer that one query with "motion allowed". Every other query is untouched.
export function withMotionAllowed(fn) {
  const original = window.matchMedia;
  window.matchMedia = (query) => (query === REDUCE_QUERY
    ? { matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }
    : original.call(window, query));
  try {
    return fn();
  } finally {
    window.matchMedia = original;
  }
}

export default function MathText({ lines, as: Tag = 'p', maxSize = 12, intro = true, className = '' }) {
  const ref = useRef(null);
  const fxRef = useRef(null);
  const [ink, accent] = useCssColors(['--ink', '--accent']);
  const { paused, calm } = useMotion();
  const text = lines.join('\n');
  // Mount lazily: only once the text has been on screen, and never unmount after scrolling away.
  const inView = useInView(ref);
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (inView) setSeen(true); }, [inView]);

  const options = () => ({
    lines,
    intro,
    layout: leftLines,
    rest: 'plain',
    motion: paused ? 'still' : 'hover',
    speed: calm ? CALM_SPEED : 1,
    palette: [rgb(accent), rgb(ink), rgb(accent, 0.75)],
    base: rgb(ink, 0.7),
    highlight: rgb(ink),
    box: 0.08,
    labels: 0,
    symbolMix: 0.4,
    legible: 0.45,
    tracking: 0,
    wordSpacing: 0.6,
    font: MONO,
    maxSize,
    hoverRadius: 3.4,
  });

  useEffect(() => {
    if (!seen) return undefined;
    let alive = true;
    import('mathglyph')
      .then(({ mount }) => {
        if (!alive || !ref.current) return;
        fxRef.current = withMotionAllowed(() => mount(ref.current, options()));
      })
      .catch((err) => console.error('[mathglyph] failed to load; showing plain text', err));
    return () => {
      alive = false;
      fxRef.current?.destroy();
      fxRef.current = null;
    };
    // Mount once per text; colour and motion changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, seen]);

  useEffect(() => {
    fxRef.current?.update(options());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ink, accent, paused, calm]);

  return <Tag ref={ref} className={`whitespace-pre-line ${className}`}>{text}</Tag>;
}
