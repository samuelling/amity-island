// One set of dimensions for the physics, the pictures and the page. Metres.
// A half the width of the tank, H the depth of water, RIM glass above the water, GT its thickness, BASE the plinth,
// HC and HW the hall's height and half width, AP half the width of the opening in its roof.
export const DIM = { A: 80, H: 80, RIM: 18, GT: 1.0, BASE: 3, HC: 250, HW: 520, AP: 100 };
// Where the seals' raft floats, x and z: over the open deep, in the half of the tank the reef leaves free.
export const RAFT = [20, -3];
// The bell buoy: where it floats, over the deep on the far side of the reef, and where on it a bird may stand.
export const BUOY = { at: [21.6, -35.2], perch: [[0, 3.86, 0], [0, 3.312, 0.27], [0, 3.312, -0.27], [0.97, 0.455, 0.06], [-0.97, 0.455, -0.06], [0, 1.263, 0.60], [0, 1.263, -0.60]] };
// Where a grown one starts: in open water beside it.
export const START = [12, -22, 10];
export const SC = DIM.A / 10;                 // how many times wider than the first tank, which was 20 m
