// A tiny rasterizer keeps every illustration sharp without asset requests.
// r draws rectangles, e ellipses and p filled polygons.
export function art(canvas) {
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  ctx.imageSmoothingEnabled = false;
  function r(x, y, a, b, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
  }
  function e(x, y, a, b, c) {
    for (let j = -b; j <= b; j++) {
      const k = Math.round(a * Math.sqrt(1 - (j * j) / (b + 0.18) ** 2));
      r(x - k, y + j, k * 2 + 1, 1, c);
    }
  }
  function p(c, z) {
    let lo = 1e4,
      hi = -1e4;
    for (let j = 1; j < z.length; j += 2) {
      lo = Math.min(lo, z[j]);
      hi = Math.max(hi, z[j]);
    }
    for (let y = Math.round(lo); y < hi; y++) {
      const hits = [];
      for (let j = 0; j < z.length; j += 2) {
        const k = (j + 2) % z.length,
          a = z[j + 1],
          b = z[k + 1];
        if (y >= a != y >= b) hits.push(Math.round(z[j] + ((z[k] - z[j]) * (y - a)) / (b - a)));
      }
      hits.sort((a, b) => a - b);
      for (let j = 0; j < hits.length; j += 2) r(hits[j], y, hits[j + 1] - hits[j] + 1, 1, c);
    }
  }
  function path(c, size, z) {
    for (let i = 0; i < z.length - 2; i += 2) {
      let a = z[i],
        b = z[i + 1],
        dx = z[i + 2] - a,
        dy = z[i + 3] - b,
        n = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let j = 0; j <= n; j++)
        r(a + (j * dx) / n - Math.floor(size / 2), b + (j * dy) / n - Math.floor(size / 2), size, size, c);
    }
  }
  function sparkle(x, y, s, c) {
    for (let i = -s; i <= s; i++) {
      let a = Math.floor(((s - Math.abs(i)) ** 2 / s) * 0.65);
      r(x - a, y + i, 2 * a + 1, 1, c);
    }
    r(x - s, y, 2 * s + 1, 1, c);
  }
  function grad(y1, y2, colors) {
    let g = ctx.createLinearGradient(0, y1, 0, y2);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    r(0, y1, w, y2 - y1, g);
  }
  return { ctx, r, e, p, path, sparkle, grad, w, h };
}

export function rand(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export const D = '#172742',
  W = '#fffdf3',
  G = '#85d555',
  Y = '#ffe673',
  J = '#248265',
  V = '#4bb059';
