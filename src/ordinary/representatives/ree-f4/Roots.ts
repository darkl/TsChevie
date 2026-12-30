import type { Field } from '../Field.js';
import { positive } from '../f4/Pair.js';
import type { OrdinaryF4Root } from '../Types.js';

// Himstedt–Huang (2009), §2. Their r_i is precisely positive root i-1
// in our long-first datum. Each row is short, long, optional correction.
const coordinates = [
  [3, 2, 6],
  [6, 9],
  [4, 1],
  [7, 5, 12],
  [8, 16, 21],
  [10, 11, 19],
  [13, 14],
  [12, 18],
  [15, 20],
  [17, 22],
  [19, 23],
  [21, 24],
];

/** Rational root groups for the exceptional isogeny. */
export function reeRoots(b: Field) {
  const t = Math.sqrt(b.size / 2);
  function alpha(i: number, u: number = 1) {
    const x = b.pow(u, t),
      digits = [x, u, b.mul(x, u)];
    return coordinates[i - 1].map((j, k) => positive(j - 1, digits[k]));
  }
  function normalizer(nodes: number[]): OrdinaryF4Root[] {
    return nodes.flatMap((root): OrdinaryF4Root[] => [
      positive(root),
      { root, parameter: 1, sign: -1 },
      positive(root),
    ]);
  }
  return { alpha, t, line: normalizer([0, 3]), suzuki: normalizer([1, 2, 1, 2]) };
}
