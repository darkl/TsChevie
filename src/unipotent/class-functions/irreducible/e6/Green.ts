import { q, ZERO, type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { transformGreenRows, polynomialCombination } from '../../../green/GreenKernel.js';
import { springerGreenBlock } from '../../../green/SpringerGreen.js';
import { freezePolynomialMatrix } from '../../symbolic/TorusPhase.js';
import type { AdjointE6Field } from './Parameters.js';
import { e6ReflectionData } from './Reflection.js';

type Table = readonly (readonly ValuePolynomial[])[];
/** Principal Green functions and ordinary unipotent restrictions in the common Geck–Hetz order. */
export interface AdjointE6Green {
  /** det(qI−δw) uniquely identifying each principal torus. */
  readonly torusOrders: readonly Poly[];
  /** Rows indexed by torusOrders, columns by Malle's u0,…,u27. */
  readonly green: Table;
  /** Class lengths in the adjoint group, in the same column order. */
  readonly classSizes: readonly ValuePolynomial[];
  /** Coefficients of ordinary characters in each unipotent Deligne–Lusztig character. */
  readonly traces: readonly (readonly number[])[];
  /** Almost rows 26,28,27 in the order 1,r,ε of the relative S3. */
  readonly intermediate: readonly (readonly Poly[])[];
  /** Thirty ordinary rows on the same 28 columns. Includes the intermediate contributions. */
  readonly values: Table;
}

// Principal Springer correspondence in characteristic two. Index each
// Weyl row by the first column of its support in Malle's order. Each
// local system on a given support has the same fibre dimension.
// Chevie.jl tbl/weyle6.jl, The Chevie Team © 1994–2001,
// Jean Michel and contributors © 2025, see LICENSES/Chevie.jl.txt.
const support = [
  26, 0, 10, 25, 1, 12, 21, 4, 19, 3, 23, 2, 16, 7, 21, 4, 11, 12, 12, 18, 8, 20, 6, 15, 9,
];
const dimensions = [
  36, 25, 20, 16, 15, 15, 13, 12, 11, 10, 9, 8, 7, 7, 7, 6, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1, 0, 0,
];

function expand(row: readonly ValuePolynomial[]) {
  const out = Array<ValuePolynomial>(28).fill(ZERO);
  for (const [i, c] of support.entries()) {
    out[c] = row[i];
  }
  for (const i of [16, 23, 26]) {
    out[i + 1] = out[i];
  }
  // The nontrivial component characters on A2, D4(a1) and E6(a3).
  // D4(a1) has S3 marks identity, three-cycle, transposition.
  const combine = (indices: number[], weights: number[][]) =>
    transformGreenRows(
      indices.map((i) => [row[i]]),
      weights,
    ).map((r) => r[0]);
  const signs = [
    [1, 1],
    [1, -1],
  ];
  out.splice(4, 2, ...combine([15, 7], signs));
  out.splice(
    12,
    3,
    ...combine(
      [17, 18, 5],
      [
        [1, 2, 1],
        [1, -1, 1],
        [1, 0, -1],
      ],
    ),
  );
  out.splice(21, 2, ...combine([14, 6], signs));
  return out;
}

// Lusztig families in §2 of the adjoint E6 paper, stored as 6S to
// preserve integrality through the contraction with the Weyl traces.
function pairing(delta: number) {
  const rows = Array.from({ length: 30 }, (_, i) =>
    Array.from({ length: 30 }, (_, j) => 6 * Number(i === j)),
  );
  function block(indices: number[], data: number[][], scale: number) {
    for (const [i, r] of indices.entries()) {
      for (const [j, c] of indices.entries()) {
        rows[r - 1][c - 1] = scale * data[i][j];
      }
    }
  }
  rows[21][21] = rows[22][22] = 6 * delta;
  for (const indices of [
    [15, 7, 9, 26],
    [16, 8, 10, 27],
  ]) {
    block(
      indices,
      [
        [1, 1, 1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, -1],
        [1, -1, -1, 1],
      ],
      3,
    );
  }
  block(
    [18, 17, 3, 19, 6, 28, 29, 30],
    [
      [1, 3, 2, 2, 1, 3, 2, 2],
      [3, 3, 0, 0, -3, -3, 0, 0],
      [2, 0, 4, -2, 2, 0, -2, -2],
      [2, 0, -2, 4, 2, 0, -2, -2],
      [1, -3, 2, 2, 1, -3, 2, 2],
      [3, -3, 0, 0, -3, 3, 0, 0],
      [2, 0, -2, -2, 2, 0, 4, -2],
      [2, 0, -2, -2, 2, 0, -2, 4],
    ],
    1,
  );
  return rows;
}

/** Six times the common Fourier matrix, including the two twisted singleton signs. */
export function e6Pairing(delta: 1 | -1): readonly (readonly number[])[] {
  return Object.freeze(pairing(delta).map((r) => Object.freeze(r)));
}

function signedColumns(delta: number) {
  const rows = Array.from({ length: 3 }, () => Array<Poly>(28).fill(ZERO));
  function pair(c: number, entries: Poly[]) {
    for (const [i, p] of entries.entries()) {
      rows[i][c] = p;
      rows[i][c + 1] = p.neg();
    }
  }
  pair(16, [q.pow(5), q.pow(7).add(q.pow(6).mul(delta)), q.pow(8).mul(delta)]);
  pair(23, [q.pow(3).mul(delta), q.pow(4), ZERO]);
  pair(26, [q.pow(2).mul(delta), ZERO, ZERO]);
  return freezePolynomialMatrix(rows);
}

function build(delta: 1 | -1): AdjointE6Green {
  const weyl = e6ReflectionData(delta);
  const block = springerGreenBlock({
    rank: 6,
    positiveRoots: 36,
    relativeRank: 6,
    relativePositiveRoots: 36,
    weyl,
    dimensions: support.map((i) => dimensions[i]),
  });
  // The preferred coset trace δ^a E(w) is normalized by the
  // Springer fibre dimension on each split local system. Their signs
  // differ on 3A1, A3+A1 and A5 in the graph form.
  const green = Object.freeze(
    block.green.map((r) =>
      Object.freeze(
        expand(
          r.map((p, i) => {
            if (delta === -1 && (dimensions[support[i]] - weyl.preferredPowers[i]) % 2 !== 0) {
              return polynomialCombination([[p, -1]]);
            }
            return p;
          }),
        ),
      ),
    ),
  );
  // Expand the row for the trivial local system in Y. The dual
  // component weights are |[a]|/|A|, including the three equal pairs.
  const classSizes = Object.freeze(
    dimensions.map((_, i) => {
      let origin = i;
      let weight = new Rational(1);
      for (const first of [4, 16, 21, 23, 26]) {
        if (i === first || i === first + 1) {
          origin = first;
          weight = new Rational(1, 2);
        }
      }
      if (i >= 12 && i <= 14) {
        origin = 12;
        weight = new Rational([1, 2, 3][i - 12], 6);
      }
      const trivial = support.findIndex((s, j) => s === origin && ![5, 6, 7, 18].includes(j));
      return polynomialCombination([[expand(block.Y[trivial])[i], weight]]);
    }),
  );
  const intermediate = signedColumns(delta);
  const S = e6Pairing(delta);
  const traces = Object.freeze(
    weyl.torusOrders.map((_, k) =>
      Object.freeze(
        S.map((row) => weyl.characters.reduce((s, v, i) => s + Number(v[k]) * row[i], 0) / 6),
      ),
    ),
  );
  const weights = S.map((row, j) => [
    ...traces.map((t, i) => new Rational(weyl.classSizes[i] * BigInt(t[j]), weyl.order)),
    ...[25, 27, 26].map((i) => new Rational(row[i], 6)),
  ]);
  const values = transformGreenRows([...green, ...intermediate], weights);
  return Object.freeze({
    green,
    classSizes,
    intermediate,
    traces,
    values,
    torusOrders: Object.freeze(weyl.torusOrders),
  });
}

const cache = new Map<string, AdjointE6Green>();
/**
 * Compute all principal Green functions and the thirty ordinary unipotent
 * restrictions in characteristic two. Indices into both matrices start at zero.
 * @example adjointE6Green('twisted').values[1][0] // q^36
 */
export function adjointE6Green(form: AdjointE6Field['form']): AdjointE6Green {
  let table = cache.get(form);
  if (table === undefined) {
    if (form === 'split') {
      table = build(1);
    } else if (form === 'twisted') {
      table = build(-1);
    } else {
      throw new RangeError('Expected split or twisted E6');
    }
    cache.set(form, table);
  }
  return table;
}
