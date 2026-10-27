import { leftLines } from './mathLayout';

test('lines start at the left edge, one line height apart, unrotated', () => {
  const m = {
    width: 500, lineH: 20,
    lines: [
      { cells: [{ w: 10 }, { w: 14 }], a1: 0 },
      { cells: [{ w: 8 }], a1: 0 },
    ],
  };
  leftLines.place(m);
  const [[a, b], [c]] = m.lines.map((L) => L.cells);
  expect([a.cx, b.cx]).toEqual([5, 17]);
  expect([a.cy, c.cy]).toEqual([10, 30]);
  expect(c.cx).toBe(4);
  expect(a.r).toBe(0);
  expect(leftLines.bands).toBe(true);
});
