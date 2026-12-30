// Lines for the tank's diary about things that are on no list. Each is written down once it has happened, and not before.
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], num = n => NUM[n] ?? String(n);
const RUNS = { herr: 'Herring', mack: 'Mackerel', salm: 'Salmon', tuna: 'Tuna' };
// e: what is in the diary. name: hers. w: she, her
export function tale(e, name, w) {
  const n = e.n ?? 1, T = {
    door: ['', 'The rays have been digging in the hollow.', 'There is something round under the sand of the hollow.', 'It is a hatch. It is on none of the plans.'][e.a] ?? 'The rays have been digging.', hatch: `${name} pulled the hatch open.`, run: `${RUNS[e.a] ?? 'Fish'} came up out of the hatch.`, freed: 'The grille under the hatch was unlocked. The room is empty.', again_: 'A very old shark came in by the gate, went round once, and left.',
    kraken: 'Something with eight arms came up out of the hatch.', orca: `A black fin went by outside, and came in. ${name} was nowhere to be seen.`, orca_: 'A black fin stood off the gate for a while. It was shut.', bull: 'A bull elephant seal hauled out on the island.', 'bull-': 'The bull is gone.', felled: `${name} brought down the bull.`,
    off: `${name} went out by the gate, by ${w.self}.`, homeagain: `${name} came back. ${w.S} has a scar that was not there before.`, scar: `One of the seals got away from ${name}, with a scar to show for it.`, mercy: `${name} had the seal with the scar, and let it go.`, rival: `${name} finally got the seal with the scar.`,
    tooth: `A tooth lay in the sand. ${name} is still growing new ones.`, big: 'There is a tooth in the sand that is not from anybody here.', hoard: `${name} has been putting things in a cave.`, night: `The feeding door was opened at ${e.a}. Nobody signed for it.`, camera: `${name} swallowed the camera.`, lens: 'The camera turned up again.', grown: `Coral has grown where ${e.a ?? 'she'} lies.`, taught: `The pups have picked something up from ${name}.` };
  return T[e.k] ?? null;
}
void num;
