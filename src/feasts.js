// What day it is. The holidays of the year by your own calendar and clock: what stands about in the tank for each of them (trims.js), and on which evenings somebody lets off fireworks
// over the hall (sparks.js). Hanukkah and the Lunar New Year move about, so they are looked up in the calendars they belong to, which every phone and every browser carries with it.
import { sunAt } from './hour.js';
const DAY = 864e5, noon = t => new Date(t.getFullYear(), t.getMonth(), t.getDate(), 12), on = (t, m, d) => t.getMonth() + 1 === m && t.getDate() === d;
const CAL = {}, parts = (cal, t) => { try { const f = CAL[cal] ??= new Intl.DateTimeFormat(`en-u-ca-${cal}`, { month: cal === 'hebrew' ? 'long' : 'numeric', day: 'numeric' }), o = {}; for (const p of f.formatToParts(t)) o[p.type] = p.value; return o; } catch { return {}; } };
// a day of the Lunar year: [month, day], or [] where that calendar is missing. A month put in between bears the number of the one before it, with a mark
export const lunar = t => { const p = parts('chinese', noon(t)); return /^\d+$/.test(p.month ?? '') ? [+p.month, +p.day] : []; };
// how many days it is since the Lunar New Year. A new moon that falls near midnight in Beijing puts those calendars out by a day, in 2027 for one, so for a while its days stand here
const FIRST = '0206 0126 0213 0203 0123 0211 0131 0219 0208 0128 0215 0204 0124 0212'.split(' ');          // 2027 to 2040
export function spring(t) { const y = t.getFullYear(), f = FIRST[y - 2027]; if (f) return Math.round((noon(t) - new Date(y, +f.slice(0, 2) - 1, +f.slice(2), 12)) / DAY); const [m, d] = lunar(t); return m === 1 ? d - 1 : m === 12 ? d - 31 : 99; }
// which evening of Hanukkah it is, 1 to 8, or 0. The candles are lit when it gets dark and the day before it is counted: the eight of them begin on the evening before the 25th of Kislev
export function hanukkah(t) { const h = t.getHours(), d = noon(t); if (h < 12) d.setDate(d.getDate() - 1); for (let n = 1; n <= 8; n++) { const p = parts('hebrew', new Date(+d - (n - 2) * DAY)); if (p.month === 'Kislev' && +p.day === 25) return n; } return 0; }
// Easter Sunday (the reckoning of Meeus)
export function easter(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, f = (b + 8) / 25 | 0, g = (b - f + 1) / 3 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return new Date(y, (n / 31 | 0) - 1, n % 31 + 1, 12); }
const fourth = t => t.getMonth() === 10 && t.getDay() === 4 && t.getDate() > 21 && t.getDate() < 29;          // Thanksgiving

// how much goes up, 0 to 3, and in which colors. alt: how high the sun stands, in degrees
export function sky(t, alt = sunAt(t).alt) {
  const m = t.getHours() * 60 + t.getMinutes(), dark = alt < -5; if (!dark) return null;
  if (on(t, 12, 31) && m > 720) return { k: 'eve', much: m >= 1435 ? 2 : m % 60 < 4 ? 2 : 1 }; if (on(t, 1, 1) && m < 45) return { k: 'new', much: m < 5 ? 3 : m < 18 ? 2 : 1 };
  if (on(t, 7, 4) && m > 720 && m < 1395) return { k: 'july', much: m >= 1290 && m < 1296 ? 3 : m >= 1260 && m < 1290 ? 2 : 1, hues: ['red', 'white', 'blue', 'red', 'white', 'blue', 'gold'] }; return null;
}
