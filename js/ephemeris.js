import * as vendor from './astronomy.browser.min.js';

// The browser build exposes a global in the page and CommonJS exports in Node.
const A = globalThis.Astronomy ?? vendor.default;
const planets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];

export function nightTime(date, lat, lon) {
  const observer = new A.Observer(lat, lon, 0);
  return A.SearchAltitude('Sun', observer, -1, date, 1, -12)?.date ?? null;
}

// Project the Sun onto the Moon's tangent plane before atmospheric refraction.
// An observer looking at the Moon sees increasing azimuth to the right.
function brightLimb(sunVector, moonVector) {
  const sun = A.HorizonFromVector(sunVector, null);
  const moon = A.HorizonFromVector(moonVector, null);
  const delta = (sun.lon - moon.lon) * A.DEG2RAD;
  const s = sun.lat * A.DEG2RAD;
  const m = moon.lat * A.DEG2RAD;
  const right = Math.cos(s) * Math.sin(delta);
  const up = Math.sin(s) * Math.cos(m) - Math.cos(s) * Math.sin(m) * Math.cos(delta);
  return Math.atan2(-up, right);
}

// Illustrative unaided-eye limits for a clear sky. Twilight and a longer
// atmospheric path near the horizon make faint objects harder to see.
function visibility(alt, sunAlt, mag, elongation) {
  if (alt <= 0) return 'below';
  if (elongation < 10) return 'sun';
  if (sunAlt >= 0) return 'day';
  const airMass = 1 / Math.sin(Math.max(3, alt) * A.DEG2RAD);
  const apparent = mag + 0.2 * (airMass - 1);
  const limit = Math.min(6, -3 - 0.55 * sunAlt);
  if (apparent <= limit) return 'visible';
  return apparent <= 6 ? 'day' : 'faint';
}

export function skyAt(date, lat, lon, stars = []) {
  const time = A.MakeTime(date);
  const observer = new A.Observer(lat, lon, 0);
  // One J2000 → local rotation accounts for precession, nutation and Earth rotation.
  const rotation = A.Rotation_EQJ_HOR(time, observer);
  const local = (vec) => A.RotateVector(rotation, vec);
  const body = (id) => local(A.Equator(id, time, observer, false, true).vec);
  function horizon(vector) {
    const point = A.HorizonFromVector(vector, 'normal');
    return { alt: point.lat, az: point.lon };
  }

  const sunlight = body('Sun');
  const moonlight = body('Moon');
  const sun = horizon(sunlight);
  const moon = horizon(moonlight);
  return {
    sun,
    moon: {
      ...moon,
      visible: moon.alt > 0,
      phase: A.MoonPhase(time),
      fraction: A.Illumination('Moon', time).phase_fraction,
      tilt: brightLimb(sunlight, moonlight),
    },
    planets: planets.map((id) => {
      const vector = body(id);
      const point = horizon(vector);
      const mag = A.Illumination(id, time).mag;
      const elongation = A.AngleBetween(sunlight, vector);
      const reason = visibility(point.alt, sun.alt, mag, elongation);
      return { id, ...point, mag, elongation, reason, visible: reason === 'visible' };
    }),
    stars: stars.map(([ra, dec, mag]) => {
      const vector = A.VectorFromSphere(new A.Spherical(dec, ra, 1), time);
      return { ...horizon(local(vector)), mag };
    }),
  };
}
