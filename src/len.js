// The length of a step in two or three directions. Math.hypot does the same and minds very large and very small numbers, which makes it many times slower.
export const hyp = (a, b = 0, c = 0) => Math.sqrt(a * a + b * b + c * c);
