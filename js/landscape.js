import { art, rand, D, W } from './pixels.js';
import { buddy } from './gecko.js';

// Lower-resolution canvas buffer for the layered landscape.
const land = document.querySelector('#land'),
  hero = document.querySelector('#home'),
  closedEyes = buddy(true);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let animation, gaze, releaseGaze;
let drawSky, loadingSky;
function followPointer(event) {
  if (reduce.matches || !event.isPrimary) return;
  clearTimeout(releaseGaze);
  gaze = { x: event.clientX, y: event.clientY };
}
function resetGaze() {
  clearTimeout(releaseGaze);
  gaze = null;
}
hero.addEventListener('pointermove', followPointer);
hero.addEventListener('pointerdown', followPointer);
hero.addEventListener('pointerup', (event) => {
  if (event.pointerType !== 'mouse' && event.isPrimary) releaseGaze = setTimeout(resetGaze, 650);
});
hero.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse') resetGaze();
});
hero.addEventListener('pointercancel', resetGaze);
window.addEventListener('blur', resetGaze);
window.addEventListener('scroll', resetGaze, { passive: true });

export function landscape() {
  const night = document.documentElement.hasAttribute('data-night');
  clearTimeout(animation);
  const mobile = innerWidth <= 720,
    narrow = innerWidth <= 900;
  const w = Math.round((land.clientWidth * 224) / land.clientHeight),
    h = 224;
  land.width = w;
  land.height = h;
  const bg = document.createElement('canvas');
  bg.width = w;
  bg.height = h;
  const { ctx, r, e, p, path, grad } = art(bg);
  const rnd = rand(81276),
    pick = (...a) => a[Math.floor(rnd() * a.length)],
    C = (a, b) => (night ? b : a);
  const lower =
    ((document.querySelector('.actions').getBoundingClientRect().bottom - land.getBoundingClientRect().top + 32) *
      h) /
    land.clientHeight;
  const scale = mobile ? Math.max(0.34, Math.min(0.76, (199 - lower) / 116, w / 179)) : narrow ? 0.88 : 1;
  const cx = Math.round(w * (mobile ? 0.51 : w > 620 ? 0.5 + 155 / w : 0.747)),
    gy = 199;
  const skyline = mobile ? 35 : 0;
  grad(0, h, night ? ['#132049', '#2c3e76', '#615fa0', '#d48da4'] : ['#8ad2ff', '#bde9ff', '#ebfbfc', '#ffedcf']);
  if (night && !loadingSky) {
    loadingSky = import('./sky.js').then(({ setupSky }) => {
      drawSky = setupSky(landscape);
      landscape();
    }).catch(error => {
      loadingSky = null;
      console.error('Night sky unavailable', error);
    });
  }
  // Preserve the daytime cloud and foliage layout.
  for (let j = 0; j < 155; j++) { rnd(); rnd(); }
  function cloud(x, y, s) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(s, s);
    const lo = C('#d5edff', '#555489'),
      mid = C('#eefaff', '#686397'),
      sun = C('#fffef6', '#8b79a7');
    const billows = [
      [-46, -3, 13, 3],
      [-30, -7, 15, 7],
      [-21, -12, 10, 7],
      [-5, -15, 16, 14],
      [6, -8, 17, 9],
      [20, -9, 10, 7],
      [30, -4, 13, 4],
    ];
    for (let [dx, dy, a, b] of billows) {
      e(dx, dy, a, b, sun);
      e(dx + 3, dy + 3, a, b, mid);
      e(dx + 5, dy + 6, a, b, lo);
    }
    r(-57, -1, 110, 5, lo);
    r(-51, 4, 89, 2, lo);
    r(-35, 6, 58, 1, lo);
    r(39, 5, 17, 1, sun);
    r(-69, 2, 11, 1, sun);
    e(-16, -7, 10, 6, mid);
    e(-28, -3, 9, 4, sun);
    e(-6, -3, 6, 2, mid);
    r(-48, -1, 31, 2, sun);
    ctx.restore();
  }
  if (!mobile) {
    cloud(-10, 57, 0.78);
    cloud(w * 0.42, 35, 0.45);
    cloud(w * 0.96, 79, 1.65);
    cloud(cx - 81, 96, 0.9);
    cloud(w * 0.5, 111, 0.36);
    cloud(6, 158, 1.28);
    cloud(w * 0.36, 153, 0.69);
  } else {
    cloud(-10, 50, 0.58);
    cloud(w + 8, 27, 0.5);
    cloud(w + 10, 150, 1);
    cloud(10, 147, 0.63);
  }
  for (let i = 0; i < w / 25; i++) {
    let x = rnd() * w,
      y = 128 + skyline + rnd() * 37;
    if (x > w * 0.47 || y > 158 || mobile) cloud(x, y, 0.28 + rnd() * 0.68);
  }
  if (night) {
    drawSky?.(bg, { mobile, cx, lower });
  } else {
    for (const m of [
      [-0.94, 54, 2],
      [-0.7, 46, 2],
      [-0.55, 60, 1],
      [0.6, 47, 1],
      [0.76, 38, 2],
    ]) {
      let x = cx + m[0] * 100 * scale,
        y = mobile ? 119 + m[1] / 4 : m[1];
      if (x < w * 0.5 && !mobile) continue;
      path('#40688e', 1, [x - 2 * m[2], y, x - m[2], y, x, y + m[2], x + m[2], y - 1, x + m[2] * 2, y - 1]);
    }
  }
  function noise(x, seed) {
    const f = (u) => {
      let n = Math.sin(u * 31.8 + seed * 716.3) * 1932.37;
      return n - Math.floor(n);
    };
    let a = Math.floor(x);
    return (f(a) - 0.5) * (1 - (x - a)) + (f(a + 1) - 0.5) * (x - a);
  }
  function pine(x, y, n, a, b) {
    n = Math.floor(n);
    r(x, y - n, 1, n, a);
    for (let j = 1; j < n; j++) {
      let bw = Math.floor((j / n) * n * 0.27 * (0.8 + noise(j / 2, x) * 0.76));
      r(x - bw, y - n + j, 2 * bw + 1, 1, a);
      if (j % 3 !== 1) r(x - bw, y - n + j, Math.max(1, bw * 0.76), 1, b);
    }
  }
  const peaks = night
    ? [
        ['#575787', '#736795'],
        ['#42497c', '#616095'],
        ['#2f4071', '#465786'],
        ['#223459', '#324872'],
      ]
    : [
        ['#9cc6ec', '#c0def4'],
        ['#77b3dc', '#92caeb'],
        ['#55a1bd', '#6eb6cf'],
        ['#39859c', '#54a5b6'],
      ];
  for (let i = 0; i < 4; i++) {
    let [a, b] = peaks[i];
    for (let x = 0; x < w; x++) {
      let j = mobile ? x / w : (x - cx) / h + 0.76;
      let y = mobile
        ? 161 + i * 11 + Math.sin(j * 5 + i * 2) * 7
        : 143 +
          15 * i -
          Math.max(0, Math.min(1, (j - 0.35) * 3)) * 28 +
          Math.sin(j * 9 + i * 3) * 10 +
          Math.cos(j * 16 + 2 + i) * 5;
      y += noise(x / 31, 23 + i) * 23 + noise(x / 9, i + 1) * 6 + noise(x / 2, i + 21) * 2;
      if (!mobile && x < w * 0.49) y = Math.max(y, 146 + i * 9 + noise(x / 9, i + 21) * 4);
      y = Math.round(y);
      r(x, y, 1, h - y, a);
      let n = noise((x + y * 0.8) / (9 - i), i);
      if (n < 0) r(x, y, 1, Math.floor(-38 * n) + 1, b);
      if (i >= 2 && rnd() < 0.58) pine(x, y + 1, 2 + rnd() * i * 1.7, a, a);
    }
  }
  // Streaks of reflected sky between the distant hills.
  if (!mobile) {
    grad(181, 218, night ? ['#63669a', '#363d6d'] : ['#b9ecf2', '#6ccadf']);
    for (let i = 0; i < w; i++) {
      r(rnd() * w, 181 + rnd() * 21, 1 + rnd() * 13, 1, C('#e6ffff', '#7f81ae'));
    }
  }
  const pineA = C('#216a78', '#17284b'),
    pineB = C('#288589', '#2b3f68');
  for (let i = 0; i < w; i++) {
    let y = mobile
      ? 194 + 7 * Math.sin((4 * i) / w)
      : 186 + 10 * Math.cos(9 * (i / w - 0.3)) + noise(i / 35, 34) * 9;
    if (!mobile) y += Math.min(21, Math.max(0, 1 - Math.abs(i / w - 0.4) * 7) * 22);
    r(i, y, 1, 60, pineA);
    if (rnd() < 0.34) pine(i, y + 1, 4 + rnd() * 11, pineA, pineB);
  }
  for (let i = 0; i < 10; i++) {
    let x = 2 + rnd() * (mobile ? w * 0.14 : w * 0.12),
      z = w - rnd() * (mobile ? w * 0.14 : w * 0.1);
    pine(x, 212, 16 + rnd() * 32, C('#1e6569', '#142240'), pineB);
    pine(z, 204, 21 + rnd() * (mobile ? 35 : 75), C('#17576a', '#121e3a'), pineB);
  }
  const bush = [C('#184b54', '#172345'), C('#1f7760', '#233960'), C('#39a766', '#345881'), C('#94d658', '#567d9d')];
  function hedge(x, y, size) {
    e(x, y, size, Math.floor(size * 0.8), bush[0]);
    e(x - 1, y - 3, size - 1, Math.floor(size * 0.75), bush[1]);
    for (let i = 0; i < size * 1.2; i++) {
      let q = x + Math.floor((rnd() - 0.5) * size * 1.55),
        v = y - size * 0.6 + Math.abs(x - q) * 0.37 + rnd() * size * 0.3;
      e(q, v, 3, 3, bush[2]);
      r(q - 2, v - 3, 3, 1, bush[3]);
      r(q - 3, v - 2, 1, 1, bush[3]);
    }
  }
  for (let i = 0; i < w / 6; i++) {
    let x = Math.floor(rnd() * w),
      d = Math.abs(x - cx);
    if (x < w * 0.16 || x > w * 0.93 || d < 98 * scale)
      hedge(x, (d < 98 * scale ? 200 : 213) - rnd() * 11, 6 + Math.floor(rnd() * 10));
  }
  const g = night
    ? ['#101930', '#1d3253', '#244466', '#33707b', '#57999a', '#8abfa1']
    : ['#164459', '#1b6657', '#25855c', '#4db451', '#90d84e', '#def074'];
  function ground(x) {
    return Math.round(
      210 +
        noise(x / 30, 2) * 4 +
        noise(x / 9, 28) * 2 -
        14 * Math.exp(-(((x - cx) / (92 * scale)) ** 2)) +
        3 * Math.sin(x / 50)
    );
  }
  for (let x = 0; x < w; x++) {
    let y = ground(x);
    r(x, y, 1, 60, g[1]);
    r(x, y, 1, 7 + rnd() * 6, g[2]);
    r(x, y - 2, 1, 5 + rnd() * 6, g[3]);
    r(x, y - 2, 1, 2 + rnd() * 3, g[4]);
    r(x, y - 2 - rnd() * 3, 1, 3, pick(g[4], g[5]));
    for (let j = 0; j < 3; j++) {
      let y2 = y + rnd() * 18;
      path(pick(g[2], g[3], g[4]), 1, [x, y2, x + 1, y2 - 2, x + 3, y2 - 3]);
    }
    if (rnd() < 0.3) r(x, y + 7 + rnd() * 9, 2, 1, g[0]);
  }
  function flower(x, y, f) {
    const a = pick('#ff93b5', '#ffcc4d', '#fffef2', '#ffa69b');
    path(g[1], 1, [x, y, x + 1, y - f]);
    r(x - 2, y - f + 4, 3, 2, g[5]);
    r(x + 1, y - f, 1, 3, a);
    r(x, y - f + 1, 3, 1, a);
    r(x + 1, y - f + 1, 1, 1, '#ff9a30');
  }
  for (let i = 0; i < w / 7; i++) {
    let x = Math.floor(rnd() * w);
    if (Math.abs(x - cx) < 74 * scale) continue;
    flower(x, ground(x) + Math.floor(rnd() * 7), 4 + Math.floor(rnd() * 8));
  }
  // Slate rock
  ctx.save();
  ctx.translate(cx, gy);
  ctx.scale(scale, scale);
  p(D, [-82, 4, -68, -5, -32, -7, -16, -5, 44, -8, 66, -5, 81, 6, 91, 30, -88, 38]);
  p(C('#667698', '#28345f'), [-81, 6, -68, -3, 57, -5, 77, 6, 84, 28, -85, 34]);
  p(C('#465877', '#182b4e'), [-81, 6, -54, 9, -39, 19, -26, 28, -83, 33]);
  p(C('#a4abc3', '#5b6a8c'), [-80, 5, -68, -3, 25, -5, 70, -1, 78, 5, 50, 10, -61, 9]);
  path(C('#e2d9c8', '#7a92b2'), 2, [-79, 4, -58, 7, -19, 7, -8, 6, 17, 7, 61, 5]);
  p(C('#485474', '#20284b'), [44, 8, 73, 5, 61, 21, 53, 23, 49, 27, 28, 28]);
  path(C('#364264', '#121f3d'), 2, [-33, 9, -21, 14, -21, 17, -12, 20]);
  for (let j = 0; j < 60; j++)
    r(rnd() * 143 - 72, rnd() * 15 + 8, 1 + rnd() * 6, 1, pick(C('#8391b1', '#465780'), C('#48597b', '#1c2742')));
  e(-5, 0, 62, 4, C('#647195', '#323f65'));
  ctx.restore();
  for (let i = 0; i < w / 3; i++) {
    let x = Math.floor(rnd() * w),
      y = 225 - Math.floor(rnd() * 6);
    if (x < 36 || x > w - 39) y -= Math.floor(rnd() * 5);
    const a = pick(g[0], g[1], g[2], g[3]);
    path(a, 2, [x, y + 9, x, y, x + pick(-3, 2, 4), y - 2 - rnd() * 5]);
    if (rnd() < 0.1) flower(x, y + 4, 6);
  }
  let frame = 0,
    dx = 0,
    dy = 0,
    openEyes = buddy(false);
  function paint() {
    let x = 0,
      y = 0;
    if (gaze && !reduce.matches) {
      const rect = land.getBoundingClientRect();
      const vx = ((gaze.x - rect.left) * w) / rect.width - (cx - 19 * scale);
      const vy = ((gaze.y - rect.top) * h) / rect.height - (gy - 76 * scale);
      const distance = Math.max(32 * scale, Math.hypot(vx, vy));
      x = Math.round((2 * vx) / distance);
      y = Math.round(vy / distance);
    }
    if (dx !== x || dy !== y) {
      dx = x;
      dy = y;
      openEyes = buddy(false, dx, dy);
    }
    const c = land.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.drawImage(bg, 0, 0);
    c.drawImage(
      frame % 32 === 23 ? closedEyes : openEyes,
      Math.round(cx - 78 * scale),
      Math.round(gy - 118 * scale),
      Math.round(170 * scale),
      Math.round(124 * scale)
    );
    let { sparkle: s } = art(land);
    for (let [x, y, k] of [
      [-61, 26, 4],
      [-69, 36, 2],
      [50, 15, 3],
      [56, 24, 1],
      [76, 50, 2],
    ]) {
      s(
        cx + scale * x,
        gy + scale * (y - 118),
        Math.max(1, k - Math.round(1 + Math.sin(frame * 0.42 + k))),
        night ? '#ffe499' : '#fffdf6'
      );
    }
    frame++;
    if (!reduce.matches) animation = setTimeout(paint, 130);
  }
  paint();
}

let resizing;
window.addEventListener('resize', () => {
  clearTimeout(resizing);
  resizing = setTimeout(landscape, 120);
});
document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(animation) : landscape()));
reduce.addEventListener?.('change', landscape);
