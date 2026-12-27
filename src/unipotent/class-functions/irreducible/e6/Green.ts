import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q, ZERO, type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { transformGreenRows, polynomialCombination } from '../../../green/GreenKernel.js';
import { springerGreenBlock } from '../../../green/SpringerGreen.js';
import { freezePolynomialMatrix } from '../../symbolic/TorusPhase.js';
import { e6Sign, type AdjointE6Field } from './Parameters.js';
import { e6ReflectionData } from './Reflection.js';

type Table = readonly (readonly ValuePolynomial[])[];
/** Principal Green functions and ordinary unipotent restrictions in the common Geck–Hetz order. */
export interface AdjointE6Green {
  /** det(qI−δw) uniquely identifying each principal torus. */
  readonly torusOrders: readonly Poly[];
  /** Rows indexed by torusOrders, columns in the Green file order for this characteristic. */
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

const fourier = [1, -1].map((delta) => Object.freeze(pairing(delta).map((r) => Object.freeze(r))));
/** Six times the common Fourier matrix, including the two twisted singleton signs. */
export function e6Pairing(delta: 1 | -1): readonly (readonly number[])[] {
  return fourier[Number(delta === -1)];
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

interface E6Projection extends Omit<AdjointE6Green, 'values'> {
  readonly principal: Table;
}
function build(delta: 1 | -1): E6Projection {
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
  const weights = S.map((_, j) =>
    traces.map((t, i) => new Rational(weyl.classSizes[i] * BigInt(t[j]), weyl.order)),
  );
  const principal = transformGreenRows(green, weights);
  return Object.freeze({
    green,
    classSizes,
    intermediate,
    traces,
    principal,
    torusOrders: Object.freeze(weyl.torusOrders),
  });
}

/** Ordinary pure values in odd characteristic, including the two
 * cyclotomic almost characters on the regular triple at p = 3. */
export interface OddE6Green extends Omit<AdjointE6Green, 'values'> {
  readonly values: readonly (readonly Value[])[];
}

/** Fourier slots 29,30 on the cubic support, in the intrinsic Lang order. */
export function cubicCorrection(slot: number, j: number, delta: 1 | -1): Value {
  const S = e6Pairing(delta);
  const z = CyclotomicNumber.rootOfUnity(3, j);
  const w = z.mul(S[28][slot]).add(z.conjugate().mul(S[29][slot]));
  return Value.of(q.pow(3)).scale(w).scale(new Rational(1, 6));
}

type GreenBranch = 2 | 3 | 'good';
const cache = new Map<string, E6Projection>();
// The principal correspondence has the same 25 local systems. Reorder
// D4(a1)'s S3 marks and the two dimension-four columns. The three
// extra pairs in characteristic two have a common principal column.
function oddTable(form: AdjointE6Field['form'], p: 3 | 'good') {
  const data = table(form, 2);
  const pairs = [16, 23, 26];
  const order = dimensions.flatMap((_, i) => (pairs.includes(i - 1) ? [] : [i]));
  [order[13], order[14]] = [order[14], order[13]];
  if (p === 3) {
    order.push(26, 26);
  } else {
    [order[18], order[19]] = [order[19], order[18]];
  }
  const reorder = (rows: Table) =>
    Object.freeze(rows.map((r) => Object.freeze(order.map((i) => r[i]))));
  const classSizes = Object.freeze(
    order.map((i) => {
      let mass = 1;
      if (pairs.includes(i)) {
        mass = 2;
      }
      let parts = 1;
      if (i === 26 && p === 3) {
        parts = 3;
      }
      return polynomialCombination([[data.classSizes[i], new Rational(mass, parts)]]);
    }),
  );
  const intermediate = freezePolynomialMatrix([0, 1, 2].map(() => order.map(() => ZERO)));
  return Object.freeze({
    ...data,
    green: reorder(data.green),
    classSizes,
    intermediate,
    principal: reorder(data.principal),
  });
}
function table(form: AdjointE6Field['form'], branch: GreenBranch): E6Projection {
  const key = form + branch;
  let data = cache.get(key);
  if (data === undefined) {
    if (form !== 'split' && form !== 'twisted') {
      throw new RangeError('Expected split or twisted E6');
    }
    if (branch === 2) {
      data = build(e6Sign(form));
    } else if (branch === 3 || branch === 'good') {
      data = oddTable(form, branch);
    } else {
      throw new RangeError('Choose a Green branch for E6');
    }
    cache.set(key, data);
  }
  return data;
}

/** Green rows and rational restrictions before inserting the cubic terms. */
export function e6Table(field: AdjointE6Field): E6Projection {
  if (field.characteristic === 'odd') {
    if (field.qMod3 === 0) {
      return table(field.form, 3);
    }
    return table(field.form, 'good');
  }
  return table(field.form, 2);
}

/**
 * Principal Green functions and thirty ordinary unipotent restrictions.
 * The default is characteristic two. Matrix indices start at zero.
 * @example adjointE6Green('twisted').values[1][0].toString(); // 'q^36'
 */
export function adjointE6Green(form: AdjointE6Field['form'], branch?: 2): AdjointE6Green;
/** Use 3 for the three regular marks or 'good' for characteristic above three.
 * @example adjointE6Green('split', 3).values[28].slice(24).length; // 3 */
export function adjointE6Green(form: AdjointE6Field['form'], branch: 3 | 'good'): OddE6Green;
export function adjointE6Green(
  form: AdjointE6Field['form'],
  branch: GreenBranch = 2,
): AdjointE6Green | OddE6Green {
  const { principal, ...data } = table(form, branch);
  const delta = e6Sign(form);
  if (branch === 2) {
    const S = e6Pairing(delta);
    const weights = S.map((r, i) => [
      ...principal.map((_, j) => new Rational(Number(i === j))),
      ...[25, 27, 26].map((j) => new Rational(r[j], 6)),
    ]);
    return Object.freeze({
      ...data,
      values: transformGreenRows([...principal, ...data.intermediate], weights),
    });
  }
  const values = principal.map((r, slot) =>
    Object.freeze(
      r.map((p, i) => {
        const value = Value.of(p);
        if (branch === 3 && i >= 24) {
          return value.add(cubicCorrection(slot, i - 24, delta));
        }
        return value;
      }),
    ),
  );
  return Object.freeze({ ...data, values: Object.freeze(values) });
}
