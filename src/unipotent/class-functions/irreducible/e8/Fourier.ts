import { CyclotomicNumber as Cyc } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { fourier as e7 } from '../e7/Green.js';
import { symmetricFive } from './Marks.js';

// Family positions and commuting-pair order, Chevie.jl tbl/weyle8.jl.
// © 1994–2001 The Chevie Team, © 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt. Indices in the source begin at one.
const binary = [
  [72, 10, 3, 117],
  [15, 8, 74, 125],
  [29, 77, 18, 118],
  [54, 35, 89, 139],
  [51, 91, 84, 129],
  [64, 32, 102, 126],
  [97, 27, 48, 140],
  [111, 60, 95, 135],
  [112, 61, 96, 136],
  [65, 33, 103, 123],
  [98, 28, 49, 141],
  [52, 92, 85, 130],
  [55, 36, 90, 138],
  [30, 78, 19, 119],
  [16, 9, 75, 124],
  [73, 11, 4, 120],
];
const exceptional = [
  [105, 62, 115, 113],
  [63, 106, 116, 114],
];
const triples = [
  [93, 40, 79, 86, 70, 128, 142, 148],
  [43, 37, 13, 45, 20, 134, 143, 149],
  [44, 38, 14, 46, 21, 137, 144, 150],
  [94, 41, 80, 87, 71, 127, 145, 151],
];
const large = [
  53, 165, 7, 59, 56, 31, 34, 104, 154, 121, 76, 133, 99, 50, 166, 12, 42, 122, 47, 26, 152, 159,
  146, 158, 88, 132, 153, 156, 147, 155, 83, 131, 164, 157, 17, 163, 162, 161, 160,
];

const swap = [
  0, 7, 13, 18, 24, 30, 34, 1, 8, 19, 10, 14, 25, 2, 11, 15, 16, 32, 3, 9, 20, 26, 22, 28, 4, 12,
  21, 27, 23, 29, 5, 31, 17, 33, 6, 35, 37, 36, 38,
];

// Rows are the conjugacy classes in each centralizer. For a 2-cycle
// the centralizer is C₂×S₃, for a double transposition it is dihedral.
function mellin() {
  const blocks = [
    Array.from({ length: 7 }, (_, j) => symmetricFive(j)),
    [
      [1, 1, 1, 1, 2, 2],
      [1, -1, 1, -1, 0, 0],
      [1, 1, 1, 1, -1, -1],
      [1, -1, -1, 1, -2, 2],
      [1, 1, -1, -1, 0, 0],
      [1, -1, -1, 1, 1, -1],
    ],
    [
      [1, 1, 1, 1, 2],
      [1, -1, -1, 1, 0],
      [1, 1, 1, 1, -2],
      [1, -1, 1, -1, 0],
      [1, 1, -1, -1, 0],
    ],
  ];
  const rows = blocks.flatMap((b) => b.map((r) => r.map((x) => Cyc.of(x))));
  for (const n of [6, 6, 4, 5]) {
    for (let j = 0; j < n; j++) {
      if (n === 6) {
        const z = Cyc.rootOfUnity(3, Math.floor(j / 2)),
          s = (-1) ** j;
        rows.push([Cyc.of(1), Cyc.of(s), z, z.mul(s), z.conjugate(), z.conjugate().mul(s)]);
      } else {
        let order = [0, 1, 2, 3, 4];
        if (n === 4) {
          order = [0, 2, 1, 3];
        }
        rows.push(order.map((k) => Cyc.rootOfUnity(n, j * k)));
      }
    }
  }
  return rows;
}
function build() {
  const rows = Array.from({ length: 166 }, (_, i) =>
    Array.from({ length: 166 }, (_, j) => Cyc.of(Number(i === j))),
  );
  function copy(target: number[], source: number[]) {
    for (const [i, r] of target.entries()) {
      for (const [j, c] of target.entries()) {
        rows[r - 1][c - 1] = Cyc.of(new Rational(e7[source[i] - 1][source[j] - 1], 6));
      }
    }
  }
  for (const t of binary) {
    copy(t, [18, 15, 7, 70]);
  }
  for (const t of exceptional) {
    copy(t, [60, 59, 76, 75]);
  }
  for (const t of triples) {
    copy(t, [50, 47, 20, 46, 14, 68, 72, 74]);
  }

  // Mellin inversion of the swap (g,h) ↦ (h,g). The squared row
  // norm is the simultaneous centralizer, including at fifth roots.
  for (const r of large) {
    rows[r - 1][r - 1] = Cyc.of(0);
  }
  const m = mellin();
  const offsets = Array<number>(m.length);
  let start = 0;
  while (start < m.length) {
    const width = m[start].length;
    offsets.fill(start, start, start + width);
    start += width;
  }
  for (const [i, k] of swap.entries()) {
    const norm = m[i].reduce((v, x) => v.add(x.mul(x.conjugate())), Cyc.of(0));
    for (const [j, a] of m[i].entries()) {
      const row = rows[large[offsets[i] + j] - 1];
      for (const [l, b] of m[k].entries()) {
        const pos = large[offsets[k] + l] - 1;
        row[pos] = row[pos].add(a.mul(b.conjugate()).div(norm));
      }
    }
  }
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}
let data: ReturnType<typeof build> | undefined;
/** Almost rows by ordinary columns. Inversion is the adjoint, including
 * the signs on the last two columns of each exceptional family. */
export function fourier(): ReturnType<typeof build> {
  return (data ??= build());
}

/** Sparse entries of a column of S, indexed from zero. */
export function components(slot: number): readonly { index: number; weight: Cyc }[] {
  return fourier().flatMap((r, index) => {
    if (r[slot].isZero) {
      return [];
    }
    return [{ index, weight: r[slot].conjugate() }];
  });
}
