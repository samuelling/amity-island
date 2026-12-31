// The light over the tank, by your own clock. The sun rises and sets when it does today on an island off Massachusetts, and its strength and color come from how high it really
// stands there. Only its place in the roof is kinder than the truth: a winter sun would never reach the water. After dusk there is the moon, in tonight's shape, and there are
// lamps round the opening in the roof, if you want them.
const { sin, cos, asin, acos, PI, min, max, floor } = Math, RAD = PI / 180, LAT = 41.4 * RAD, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// numbers in a table, by the height of the sun
const at = (T, a) => { let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++; const [p, q] = [T[i], T[i + 1]], k = clamp((a - p[0]) / (q[0] - p[0]), 0, 1); return p.slice(1).map((v, j) => v + (q[j + 1] - v) * k); };
// what is left of the sun after its way through the air
const BEAM = [[-1.2, 0, 0, 0], [0, 0.11, 0.040, 0.012], [3, 0.36, 0.185, 0.070], [8, 0.68, 0.450, 0.245], [15, 0.88, 0.720, 0.520], [24, 1, 0.925, 0.800], [35, 1, 0.964, 0.873]];
// how bright the sky is, against noon; and the tint of its clouds, which the low sun still reaches when the ground has lost it
const VEIL = [[-14, 0.0024, 0.0030, 0.0040], [-9, 0.010, 0.012, 0.019], [-6, 0.046, 0.049, 0.073], [-3, 0.135, 0.120, 0.156], [0, 0.260, 0.232, 0.250], [4, 0.460, 0.440, 0.445], [10, 0.720, 0.720, 0.720], [20, 0.950, 0.950, 0.950], [30, 1, 1, 1]];
const CLOUD = [[-8, 1, 1, 1], [-5, 1.25, 0.92, 1.05], [-2, 1.90, 0.88, 0.86], [1, 1.90, 1.02, 0.72], [5, 1.38, 1.06, 0.82], [14, 1, 1, 1]];

// where the sun stands: its height in degrees, and by its own time when it rose and when it will set. An hour of summer time is taken off the clock again
export function sunAt(t) {
  const y = t.getFullYear(), east = m => -new Date(y, m, 1).getTimezoneOffset(), h = t.getHours() + t.getMinutes() / 60 + t.getSeconds() / 3600 - (-t.getTimezoneOffset() - min(east(0), east(6))) / 60;
  const n = (Date.UTC(y, t.getMonth(), t.getDate()) - Date.UTC(y, 0, 1)) / 864e5 + h / 24, g = 2 * PI * (n - 3) / 365.25, l = (280.46 + 0.98565 * n + 1.915 * sin(g) + 0.02 * sin(2 * g)) * RAD, dec = asin(sin(23.44 * RAD) * sin(l)), eq = -7.66 * sin(g) + 9.87 * sin(2 * (280.46 + 0.98565 * n) * RAD);
  const s = h + (17.6 + eq) / 60, half = acos(clamp((sin(-0.83 * RAD) - sin(LAT) * sin(dec)) / (cos(LAT) * cos(dec)), -1, 1)) / (15 * RAD); return { alt: asin(sin(LAT) * sin(dec) + cos(LAT) * cos(dec) * cos((s - 12) * 15 * RAD)) / RAD, s, rise: 12 - half, set: 12 + half };
}
// the moon: 0 new, 0.5 full, 1 new again
export const moonAt = t => { const d = (t.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588; return d - floor(d); };
const AZ = Math.atan2(0.12, 0.30), toward = (el, az) => [cos(el * RAD) * cos(AZ + az * RAD), sin(el * RAD), cos(el * RAD) * sin(AZ + az * RAD)];

// beam: what comes straight from the sun or the moon, disc: which of them. veil, cloud: the sky. el, az: where the light stands. night: how far your eyes have got used to the dark. moon: its shape
export const NOON = { beam: [1, 0.964, 0.873], veil: [1, 1, 1], cloud: [1, 1, 1], el: 71.2, az: 0, disc: 1, night: 0, moon: 0.5, lamps: 0, alt: 70, name: 'noon' };
export function hourOf(t, lamps = 0) {
  const { alt, s, rise, set } = sunAt(t), up = alt > -3, len = set - rise, q = up ? clamp((s - rise) / len, 0, 1) : clamp(((s - set + 24) % 24) / (24 - len), 0, 1), arc = max(0, sin(PI * q)) ** 0.75, m = moonAt(t), full = 0.5 - 0.5 * cos(2 * PI * m), k = ss(-2.5, -8, alt) * (0.052 + 0.030 * full);
  const beam = at(BEAM, alt).map((v, i) => v + k * [0.60, 0.79, 1.02][i]), veil = at(VEIL, alt), L = lamps * ss(6, -2, alt), dark = 0.10 * ss(4, -2, alt) + 0.52 * ss(-2, -10, alt);
  return { beam: beam.map((v, i) => max(v, L * 0.62 * [1, 0.972, 0.905][i])), veil, cloud: at(CLOUD, alt), el: up ? 40 + 31.2 * arc : 44 + 20 * arc, az: (q - 0.5) * 148, disc: ss(-1.2, 0.5, alt), night: dark * (1 - L), moon: m, lamps: L, alt, name: alt > 14 ? 'day' : alt > -0.8 ? (s < 12 ? 'morning' : 'evening') : alt > -6 ? (s < 12 ? 'dawn' : 'dusk') : 'night' };
}
export const dirOf = h => toward(h.el, h.az);
