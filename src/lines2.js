// What Miss Herring says about the things she was not supposed to do, and later on. Until a line has been spoken (tools/voices2.py fills in where it is in assets/more.mp3), the screen says it alone.
// Written as [caption, caption, …]; TIMES is what the tool writes
import { TIMES } from './times2.js';
export const SAID = {
  no_ring: ['Sharks do not ring bells.', 'That was the current.'],
  no_fisher: ['It was in the way of its mouth.', 'That is not hunting.', 'That is traffic.'],
  no_hours: ['A shark cannot tell the time.', 'Where would it wear the watch?'],
  no_glass: ['It was not looking at you.', 'It was looking at your lunch.'],
  no_spy: ['It was only stretching.', 'Upward.', 'With its eyes open.'],
  no_alone: ['Nobody plays school for fun.', 'I have asked around.'],
  no_self: ['I came to feed the shark.', 'There was nothing for me to do.', 'I have never been so insulted.'],
  idle: ['Well. It fed itself.', 'It amused itself.', 'I sat on a chair.'],
};
const est = L => { let t = 0; const c = L.map(s => { const a = t; t += 0.45 + s.length * 0.062; return [+a.toFixed(2), s]; }); return { d: +t.toFixed(2), c }; };
export const MORE = Object.fromEntries(Object.entries(SAID).map(([k, L]) => { const T = TIMES[k]; return [k, T ? { f: 1, a: T.a, d: T.d, c: L.map((s, i) => [T.t[i] ?? 0, s]), e: T.e } : { ...est(L), e: '' }]; }));
