// What is said while you are busy with something else (aside.js): Miss Herring at the edge of the raft and further on, and whoever else has an opinion. Until a line has been spoken
// (tools/voices3.py fills in where it is in assets/acts.mp3), the bubble says it alone. Written as: how she stands and feels, phrase by phrase, and then the phrases
import { TIMES } from './times3.js';
export const SAID = {
  // feeding by hand
  hand: ['point calm|show happy|clutch nervous', 'Hold the fish out over the water.', 'Let go when you see teeth.', 'Not before. And certainly not after.'],
  greet_1: ['wave happy|point calm', 'There you are!', 'Fish out. Fingers in.'],
  greet_2: ['point calm|show calm', 'It hasn’t eaten.', 'I’m only mentioning it.'],
  greet_3: ['show calm|clutch nervous', 'I’ll stand over here.', 'Well over here.'],
  clean_1: ['show happy|wave happy', 'Out of the hand,', 'and into the shark.'],
  clean_2: ['point calm|point calm', 'Textbook.', 'Page four.'],
  clean_3: ['show calm|clutch calm', 'It didn’t say thank you.', 'They never do.'],
  clean_4: ['wave happy|show happy', 'Ten fingers!', 'I do like a round number.'],
  clean_5: ['point calm|clutch nervous', 'Very nice.', 'I had my eyes closed.'],
  clean_6: ['show calm|point calm', 'And it still doesn’t', 'know your name.'],
  close_1: ['clutch shock|clutch nervous', 'Oh!', 'I felt that from here.'],
  close_2: ['clutch nervous|show nervous', 'That was its nose, dear.', 'And your thumb.'],
  close_3: ['clutch shock|point nervous', 'Never do that again.', 'Do it once more.'],
  early_1: ['show calm|point calm', 'The fish left', 'before the shark arrived.'],
  early_2: ['point calm|show calm', 'We call that', 'littering.'],
  early_3: ['clutch calm|point happy', 'Hold on a little longer.', 'What’s the worst that could happen?'],
  short_1: ['point calm|show happy', 'It’s a shark, dear.', 'Not a giraffe.'],
  short_2: ['clutch calm|point calm', 'So close!', 'Well. No.'],
  short_3: ['point calm|show calm', 'Come down a rung.', 'It has no pride, but come down.'],
  look_1: ['clutch nervous|show nervous', 'It only wanted to see who it was.', 'Now it knows.'],
  look_2: ['clutch nervous|clutch nervous', 'Don’t move.', 'It’s reading the label.'],
  high: ['show happy|wave happy', 'Nobody’s been that high', 'with all their fingers!'],
  five: ['wave happy|point calm|show nervous', 'Five in a row!', 'Somebody write that down.', 'Oh. That’s me.'],
  glove1: ['clutch shock|point nervous|show happy|clutch calm', 'Count your fingers.', 'Five? Good.', 'Here’s another glove.', 'It’s for the other hand.'],
  glove2: ['clutch nervous|show happy', 'That was the last glove we had.', 'I’ve brought you an oven mitt.'],
  glove3: ['show happy|point nervous', 'I knitted you something.', 'Do try not to get it wet.'],
  glove4: ['clutch shock|clutch grave', 'That took me', 'a week.'],
  full: ['show happy|clutch calm', 'It’s had enough.', 'And so have I.'],
};
const est = L => { let t = 0; const c = L.map(s => { const a = t; t += 0.45 + s.length * 0.062; return [+a.toFixed(2), s]; }); return { d: +(t + 0.3).toFixed(2), c }; };
// who: whose voice it is, by how its name begins. All the others are hers
export const whose = k => k.startsWith('rem_') ? 'agent' : 'herring';
export const ACTS = Object.fromEntries(Object.entries(SAID).map(([k, [how, ...L]]) => { const T = TIMES[k], play = how.split('|').map(v => v.split(' ')); return [k, { play, ...(T ? { a: T.a, d: T.d, c: L.map((s, i) => [T.t[i] ?? 0, s]), e: T.e } : { ...est(L), e: '' }) }]; }));
