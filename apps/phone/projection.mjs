// Project a 345 x 603 design surface onto the glass in the decoded video frame.
// CSS uses column-major matrices. Perspective (g,h) accounts for the angled handset.
export const width = 345,
  height = 603;
export function project([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const u = x1 - x2,
    v = x3 - x2,
    w = x0 - x1 + x2 - x3;
  const s = y1 - y2,
    t = y3 - y2,
    z = y0 - y1 + y2 - y3;
  const det = u * t - v * s;
  if (!Number.isFinite(det) || Math.abs(det) < 1) throw Error('Invalid glass bounds');
  const g = (w * t - v * z) / det,
    h = (u * z - w * s) / det;
  if (Math.min(1 + g, 1 + h, 1 + g + h) <= 0) throw Error('Invalid glass perspective');
  return [
    (x1 - x0 + g * x1) / width,
    (y1 - y0 + g * y1) / width,
    0,
    g / width,
    (x3 - x0 + h * x3) / height,
    (y3 - y0 + h * y3) / height,
    0,
    h / height,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ];
}

// Precompute small sampling windows in the uncovered wallpaper beside each pane.
// The coordinates are in the same projected space as the controls.
export function lightSamples(m, top, span, rows) {
  const samples = [];
  for (let row = 0; row < rows; row++) {
    const y = top + ((row + 0.5) * span) / rows;
    for (const x of [10, width - 10]) {
      const w = m[3] * x + m[7] * y + 1;
      const u = (m[0] * x + m[4] * y + m[12]) / w;
      const v = (m[1] * x + m[5] * y + m[13]) / w;
      samples.push([Math.round(u) - 4, Math.round(v) - 4]);
    }
  }
  return samples;
}

export function framing(width, height, close) {
  // Preserve both HUD corners in landscape. Portrait follows the hand.
  if (!close && width / height >= 1.48) {
    const scale = Math.min(width / 1904, height / 1040);
    return { scale, left: (width - 1904 * scale) / 2, top: (height - 1040 * scale) / 2 };
  }
  const scale = close ? Math.min(height / 768, width / 456) : Math.min(height / 908, width / 500);
  function offset(total, span, target) {
    const delta = total - span * scale;
    return Math.min(Math.max(0, delta), Math.max(Math.min(0, delta), target));
  }
  const center = close ? 0.5 : Math.min(0.62, Math.max(0.5, (width / height) * 0.42));
  const left = offset(width, 1904, width * center - 1270 * scale);
  const top = offset(height, 1040, height / 2 - 556 * scale);
  return { scale, left, top };
}
