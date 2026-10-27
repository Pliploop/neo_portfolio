// Flush-left variant of mathglyph's built-in 'lines' layout, via its public layout interface:
// each line starts at the left edge, so widening glyphs push the line rightward only.
export const leftLines = {
  name: 'left-lines',
  bands: true,
  place(m) {
    m.lines.forEach((L, i) => {
      let x = 0;
      const mid = (i + 0.5) * m.lineH;
      L.cells.forEach((c) => {
        c.cx = x + c.w / 2;
        c.cy = mid;
        c.r = 0;
        x += c.w;
      });
    });
  },
};
