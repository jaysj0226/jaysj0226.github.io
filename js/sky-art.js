import { art } from './pixels.js';
import { constellations } from './stars.js';

const rad = Math.PI / 180;
export const colors = {
  Mercury: '#d1c7b7',
  Venus: '#fff2bc',
  Mars: '#ff9f83',
  Jupiter: '#ffd58a',
  Saturn: '#f4dba1',
  Uranus: '#92ede4',
  Neptune: '#83aaff',
};
export const planetName = (id, en) =>
  en
    ? id
    : {
        Mercury: '수성',
        Venus: '금성',
        Mars: '화성',
        Jupiter: '목성',
        Saturn: '토성',
        Uranus: '천왕성',
        Neptune: '해왕성',
      }[id];

// Shade the visible hemisphere with a light vector in the observer's local frame.
function moonDisk(ctx, moon, x, y, radius, rotation = 0) {
  const z = 2 * moon.fraction - 1;
  const side = Math.sqrt(Math.max(0, 1 - z * z));
  const dx = side * Math.cos(moon.tilt + rotation);
  const dy = side * Math.sin(moon.tilt + rotation);
  for (let j = -radius; j <= radius; j++) {
    for (let i = -radius; i <= radius; i++) {
      const depth = radius ** 2 - i ** 2 - j ** 2;
      if (depth < 0) continue;
      ctx.fillStyle = i * dx + j * dy + Math.sqrt(depth) * z >= 0 ? '#fff1bc' : '#43548c';
      ctx.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
    }
  }
}

export function phaseIcon(canvas, moon) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const r = canvas.width / 2;
  moonDisk(ctx, moon, r, r, r - 1);
}

function starLimit(sun) {
  return Math.min(5.5, -3 - 0.65 * sun.alt);
}

function traceFigures(ctx, points, maxGap) {
  ctx.beginPath();
  for (const figure of constellations) {
    for (const line of figure.lines) {
      let prev;
      for (const i of line) {
        const p = points[i];
        if (prev && p && Math.abs(p.x - prev.x) < maxGap) {
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(p.x, p.y);
        }
        prev = p;
      }
    }
  }
  ctx.stroke();
}

// A stereographic crop keeps the constellations recognizable near the zenith.
// Follow the Moon or the brightest visible planet in the space beside the text.
export function panorama(canvas, sky, lines, { mobile, cx, lower }) {
  const { ctx, w, r, sparkle } = art(canvas);
  const { sun, moon, planets, stars } = sky;
  const bright = planets.filter((p) => p.visible).sort((a, b) => a.mag - b.mag);
  const target = moon.visible ? moon : bright[0];
  const aim = target?.az ?? 180;
  const x0 = mobile ? w * 0.83 : Math.max(w * 0.58, cx - 59);
  const y0 = mobile ? (lower + 145) / 2 : 62;
  const scale = mobile ? 47 : 81;
  const pitch = (45 + ((target?.alt ?? 45) - 45) * (mobile ? 0.78 : 0.63)) * rad;
  const sin = Math.sin(pitch);
  const cos = Math.cos(pitch);
  function project({ alt, az }) {
    if (alt <= 0) return null;
    const angle = (az - aim) * rad;
    const up = Math.sin(alt * rad);
    const forward = Math.cos(alt * rad) * Math.cos(angle);
    const k = 2 * scale / (1 + forward * cos + up * sin);
    const x = x0 + k * Math.cos(alt * rad) * Math.sin(angle);
    const y = y0 - k * (up * cos - forward * sin);
    if (x < 0 || x > w || y < (mobile ? lower - 7 : 28) || y > (mobile ? 164 : 113)) return null;
    if (!mobile && x < w * 0.5) return null;
    return { x, y };
  }
  const limit = starLimit(sun);
  const points = stars.map((s) => (s.mag <= limit ? project(s) : null));
  ctx.save();
  if (lines) {
    ctx.lineWidth = 0.42;
    ctx.strokeStyle = '#a0d4ff8c';
    traceFigures(ctx, points, scale * 0.65);
  }
  points.forEach((p, i) => {
    if (!p) return;
    const mag = stars[i].mag;
    if (mag < 1.6) sparkle(p.x, p.y, mag < 0.5 ? 2 : 1, '#fff9da');
    else r(p.x, p.y, 1, 1, mag < 2.6 ? '#f6f2ff' : mag < 3.8 ? '#bbcbffad' : '#cad8ff5c');
  });
  for (const planet of bright) {
    const p = project(planet);
    if (!p) continue;
    sparkle(p.x, p.y, planet.mag < -1 ? 3 : 2, colors[planet.id]);
    r(p.x, p.y, 1, 1, '#fffce8');
  }
  const m = project(moon);
  if (m && moon.fraction > 0.002) moonDisk(ctx, moon, m.x, m.y, mobile ? 9 : 13);
  ctx.restore();
}

export function drawChart(canvas, sky, lines, en) {
  const ctx = canvas.getContext('2d');
  const { sun, moon, planets, stars } = sky;
  const radius = 193;
  function project({ alt, az }) {
    if (alt <= 0) return null;
    const d = radius * (1 - alt / 90);
    return { x: -d * Math.sin(az * rad), y: -d * Math.cos(az * rad) };
  }
  ctx.setTransform(2, 0, 0, 2, 450, 450);
  ctx.lineWidth = 1;
  ctx.clearRect(-225, -225, 450, 450);
  function circle(x, y, r, color, fill = true) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  }
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, '#09152f');
  gradient.addColorStop(1, sun.alt >= 0 ? '#44719a' : '#223968');
  circle(0, 0, radius, gradient);
  circle(0, 0, radius, '#658aca', false);
  ctx.save();
  ctx.setLineDash([2, 5]);
  for (const f of [1 / 3, 2 / 3]) circle(0, 0, radius * f, '#6f8fb770', false);
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.lineTo(0, radius);
  ctx.moveTo(-radius, 0);
  ctx.lineTo(radius, 0);
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#bfddfc';
  (en ? ['N', 'E', 'S', 'W'] : ['북', '동', '남', '서']).forEach((label, i) =>
    ctx.fillText(label, -211 * Math.sin((i * Math.PI) / 2), -211 * Math.cos((i * Math.PI) / 2)),
  );

  const limit = starLimit(sun);
  const points = stars.map((s) => (s.mag <= limit ? project(s) : null));
  if (lines) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#92caff70';
    traceFigures(ctx, points, Infinity);
  }
  points.forEach((p, i) => {
    if (!p) return;
    const mag = stars[i].mag;
    circle(
      p.x,
      p.y,
      Math.max(0.65, 2.35 - mag * 0.37),
      mag < 1.6 ? '#fff7da' : mag < 3.5 ? '#f3f8ff' : '#9db7dd',
    );
  });

  // Reserve the brightest objects first, then fit a few constellation names.
  const boxes = [];
  function label(p, text, color, offset, bold = false) {
    ctx.font = (bold ? 'bold ' : '') + '14px sans-serif';
    const width = ctx.measureText(text).width / 2 + 3;
    for (const dy of bold ? [offset, -offset, offset + 18, -offset - 18] : [offset, -offset]) {
      const y = p.y + dy;
      if (Math.hypot(Math.abs(p.x) + width, Math.abs(y) + 7) > 194) continue;
      if (boxes.some((b) => Math.abs(b.y - y) < 18 && Math.abs(b.x - p.x) < width + b.width)) continue;
      boxes.push({ x: p.x, y, width });
      ctx.strokeStyle = '#101d3b';
      ctx.lineWidth = 3;
      ctx.strokeText(text, p.x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, p.x, y);
      break;
    }
  }
  const objects = planets.filter((p) => p.visible).map((p) => [p, planetName(p.id, en), colors[p.id]]);
  if (sun.alt > 0) objects.push([sun, en ? 'Sun' : '태양', '#ffd578']);
  if (moon.visible) objects.unshift([moon, en ? 'Moon' : '달', '#fff1bc']);
  for (const [body, name, color] of objects) {
    const p = project(body);
    if (body === moon) moonDisk(ctx, moon, p.x, p.y, 10, Math.PI - moon.az * rad);
    else {
      circle(p.x, p.y, 9, color + '35');
      circle(p.x, p.y, body === sun ? 7 : 4.5, color);
    }
    boxes.push({ ...p, width: 10 });
    label(p, name, color, 19, true);
  }
  if (!lines) return;
  const figures = constellations
    .map((figure) => {
      const ids = [...new Set(figure.lines.flat())].filter((i) => points[i]);
      return { figure, ids };
    })
    .filter((f) => f.ids.length >= 4)
    .sort((a, b) => Math.min(...a.ids) - Math.min(...b.ids));
  for (const { figure, ids } of figures.slice(0, 12)) {
    const mean = (axis) => ids.reduce((n, i) => n + points[i][axis], 0) / ids.length;
    label({ x: mean('x'), y: mean('y') }, en ? figure.en : figure.ko, '#adcaef', 10);
  }
}
