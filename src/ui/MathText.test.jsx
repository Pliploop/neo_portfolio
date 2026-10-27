import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { mount } from 'mathglyph';
import MathText, { withMotionAllowed } from './MathText';
import { __resetMotion } from '../hooks/useMotion';

const fx = { update: vi.fn(), destroy: vi.fn() };
vi.mock('mathglyph', () => ({ mount: vi.fn(() => fx) }));

afterEach(() => { vi.clearAllMocks(); localStorage.clear(); __resetMotion(); globalThis.__setReducedMotion(false); });

async function flush() { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); }

test('keeps the plain text in the DOM and mounts plain-at-rest glyphs', async () => {
  render(<MathText lines={['Music AI · Retrieval']} />);
  expect(screen.getByText('Music AI · Retrieval')).toBeInTheDocument();
  await flush();
  expect(mount).toHaveBeenCalledTimes(1);
  const [, opts] = mount.mock.calls[0];
  expect(opts).toMatchObject({ lines: ['Music AI · Retrieval'], rest: 'plain', motion: 'hover' });
  expect(opts.palette.length).toBeGreaterThan(0);
});

test('the pause button stills it, and unmounting destroys it', async () => {
  localStorage.setItem('motion', 'paused');
  __resetMotion();
  const { unmount } = render(<MathText lines={['x']} />);
  await flush();
  expect(mount.mock.calls[0][1].motion).toBe('still');
  unmount();
  expect(fx.destroy).toHaveBeenCalled();
});

test('reduced motion means calm (slower), not frozen: the library sees motion allowed while mounting', () => {
  globalThis.__setReducedMotion(true);
  const seen = withMotionAllowed(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  expect(seen).toBe(false);
  expect(window.matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
});

test('small labels can skip the intro decode', async () => {
  render(<MathText lines={['ISMIR 2025']} intro={false} />);
  await flush();
  expect(mount.mock.calls[0][1]).toMatchObject({ intro: false });
});

test('waits until it scrolls into view before loading and mounting', async () => {
  const OriginalIO = globalThis.IntersectionObserver;
  let fire;
  globalThis.IntersectionObserver = class { constructor(cb) { fire = cb; } observe() {} unobserve() {} disconnect() {} };
  render(<MathText lines={['below the fold']} />);
  await flush();
  expect(mount).not.toHaveBeenCalled();
  await act(async () => { fire([{ isIntersecting: true }]); });
  await flush();
  expect(mount).toHaveBeenCalledTimes(1);
  globalThis.IntersectionObserver = OriginalIO;
});
