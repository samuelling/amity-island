// One animal's mistake must not stop the tank. Each part that lives on its own is stepped behind a fence: when it fails, that is said once, the part rests for
// twenty seconds and tries again, and after the third time it is left out until the page is opened anew. In the tests nothing is caught, so that they hear of it.
const strict = typeof document === 'undefined' || /[?&]test=/.test(location.search), out = new Map();
export function fence(name, f) {
  if (strict) return f(); const b = out.get(name); if (b && (b.n > 2 || performance.now() < b.till)) return;
  try { return f(); } catch (e) { const q = b ?? { n: 0 }; q.n++; q.till = performance.now() + 2e4; out.set(name, q); console.error(`${name}: ${e?.stack || e}`); }
}
