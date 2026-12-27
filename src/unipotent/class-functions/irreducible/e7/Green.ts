import { q, ZERO, type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  type RationalLaurentPolynomial as Fraction,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { polynomialCombination, transformGreenRows } from '../../../green/GreenKernel.js';
import { springerGreenBlock } from '../../../green/SpringerGreen.js';
import { e6Pairing } from '../e6/Green.js';
import { reflectionData } from './Reflection.js';

// Springer supports from Chevie.jl tbl/weyle7.jl (see Reflection.ts),
// translated into the zero-based column order of GreenE7char2.g.
const support = [
  68, 0, 1, 66, 7, 53, 62, 5, 3, 60, 64, 2, 17, 46, 56, 4, 5, 62, 15, 40, 30, 25, 8, 58, 53, 11, 32,
  23, 58, 8, 49, 12, 42, 21, 10, 55, 14, 44, 51, 13, 35, 27, 20, 39, 17, 46, 41, 16, 17, 46, 28, 36,
  26, 38, 42, 21, 36, 28, 33, 33,
];
const dimensions = [
  63, 46, 37, 36, 31, 30, 30, 28, 25, 25, 22, 21, 21, 21, 20, 18, 17, 16, 16, 16, 16, 15, 15, 15,
  15, 15, 14, 13, 13, 13, 12, 12, 12, 11, 11, 10, 10, 10, 9, 9, 9, 8, 8, 8, 7, 7, 7, 7, 7, 6, 6, 6,
  6, 6, 6, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0, 0,
];
const signRows = [7, 22, 33, 50, 58, 51, 32, 5, 23, 6, 12, 13];
const standardRows = [44, 45];
const positive = [23, 51, 66, 44, 60, 49, 30, 64, 56, 68];
const mizuno = [85, 41, 10, 52, 21, 38, 77, 13, 28, 1];
const names = [
  'A0',
  'A1',
  '2A1',
  "3A1''",
  "3A1'",
  'A2',
  '4A1',
  'A2+A1',
  'A2+2A1',
  'A2+3A1',
  '2A2',
  'A3',
  "(A3+A1)''",
  '2A2+A1',
  "(A3+A1)'",
  'D4(a1)',
  'A3+2A1',
  'D4(a1)+A1',
  'D4',
  '(A3+A2)2',
  'A3+A2',
  'A3+A2+A1',
  'A4',
  'D4+A1',
  "A5''",
  'A4+A1',
  'A4+A2',
  'D5(a1)',
  'D5(a1)+A1',
  "A5'",
  "(A5+A1)''",
  'D6(a2)',
  "(A5+A1)'",
  'D5',
  'D6(a2)+A1',
  'D5+A1',
  'D6(a1)',
  'A6',
  'D6(a1)+A1',
  'D6',
  'E6(a1)',
  'E6',
  'D6+A1',
  'E7(a2)',
  'E7(a1)',
  'E7',
];
const starts = [...new Set(support)].sort((a, b) => a - b);

function mark(i: number) {
  const position = starts.filter((x) => x <= i).length - 1;
  const first = starts[position];
  const offset = i - first;
  const j = positive.indexOf(first);
  const size = (starts[position + 1] ?? 72) - first;
  let component = '1';
  if (j !== -1) {
    component = 'y' + mizuno[j] + '@' + offset;
  } else if (size === 2) {
    component = ['1', '(12)'][offset];
  } else if (size === 3) {
    component = ['1', '(12)', '(123)'][offset];
  }
  const name = names[position];
  return Object.freeze({
    name,
    component,
    label: [name, component].join(':'),
    first,
    offset,
    size,
  });
}
const marks = Object.freeze(dimensions.map((_, i) => mark(i)));
/** Expand the principal Springer correspondence on rational component classes. */
export function principalBlock(
  support: readonly number[],
  dimensions: readonly number[],
  marks: readonly { first: number; offset: number; size: number }[],
  signRows: readonly number[],
): Omit<EvenE7Green, 'marks' | 'intermediate'> {
  const starts = [...new Set(support)].sort((a, b) => a - b);
  const local = starts.map((s) => support.flatMap((v, i) => (v === s ? [i] : [])));
  const fibres = marks.map(({ first, offset, size }) => {
    const rows = local[starts.indexOf(first)];
    const trivial = rows.find((i) => !signRows.includes(i) && !standardRows.includes(i))!;
    const sign = rows.find((i) => signRows.includes(i));
    const standard = rows.find((i) => standardRows.includes(i));
    let weight = new Rational(1, size);
    if (standard !== undefined) {
      weight = new Rational([1, 3, 2][offset], 6);
    }
    function expand(row: readonly ValuePolynomial[]) {
      if (sign === undefined) {
        return row[trivial];
      }
      const terms: [ValuePolynomial, number][] = [
        [row[trivial], 1],
        [row[sign], (-1) ** offset],
      ];
      if (standard !== undefined) {
        terms.push([row[standard], [2, 0, -1][offset]]);
      }
      return polynomialCombination(terms);
    }
    return { expand, trivial, weight };
  });

  const weyl = reflectionData();
  const block = springerGreenBlock({
    rank: 7,
    positiveRoots: 63,
    relativeRank: 7,
    relativePositiveRoots: 63,
    weyl,
    dimensions: support.map((i) => dimensions[i]),
  });
  const green = Object.freeze(
    block.green.map((row) => Object.freeze(fibres.map((f) => f.expand(row)))),
  );
  const classSizes = Object.freeze(
    fibres.map(({ trivial, expand, weight }) =>
      rationalValue(polynomialCombination([[expand(block.Y[trivial]), weight]])),
    ),
  );
  const traces = Object.freeze(
    weyl.torusOrders.map((_, k) =>
      Object.freeze(
        fourier.map(
          (_, j) => weyl.characters.reduce((s, v, i) => s + Number(v[k]) * fourier[i][j], 0) / 6,
        ),
      ),
    ),
  );
  const weights = fourier.map((_, j) =>
    traces.map((t, i) => new Rational(weyl.classSizes[i] * BigInt(t[j]), weyl.order)),
  );
  const principal = transformGreenRows(green, weights);
  return Object.freeze({
    green,
    classSizes,
    traces,
    principal,
    torusOrders: Object.freeze(weyl.torusOrders),
  });
}
// Six times the Fourier matrix. The exceptional signs act on ordinary
// columns, so the inverse uses the transpose also in this family.
function pairing() {
  const rows = Array.from({ length: 76 }, (_, i) =>
    Array.from({ length: 76 }, (_, j) => 6 * Number(i === j)),
  );
  const S = e6Pairing(1);
  function block(group: number[], source: number[]) {
    for (const [i, r] of group.entries()) {
      for (const [j, c] of group.entries()) {
        rows[r - 1][c - 1] = S[source[i] - 1][source[j] - 1];
      }
    }
  }
  for (const set of [
    [18, 15, 7, 70],
    [29, 6, 24, 63],
    [55, 44, 33, 65],
    [57, 21, 52, 69],
    [58, 22, 51, 62],
    [56, 43, 34, 66],
    [30, 5, 23, 67],
    [17, 16, 8, 61],
    [60, 59, 76, 75],
  ]) {
    block(set, [15, 7, 9, 26]);
  }
  for (const row of rows) {
    row[74] *= -1;
    row[75] *= -1;
  }
  for (const set of [
    [50, 47, 20, 46, 14, 68, 72, 74],
    [49, 48, 19, 45, 13, 64, 71, 73],
  ]) {
    block(set, [18, 17, 3, 19, 6, 28, 29, 30]);
  }
  return Object.freeze(rows.map((r) => Object.freeze(r)));
}
/** Six times the split pairing, almost characters by ordinary rows. */
export const fourier = pairing();

/** D₄ inductions on signed cycles 111|, 11|1, 1|11, |111, 21|, 1|2, 2|1, |21, 3|, |3. */
export const inductions = [
  [1, -1, 1, -1, 1, -1, -1, 1, 1, -1],
  [2, -2, 2, -2, 0, 0, 0, 0, -1, 1],
  [1, -1, 1, -1, -1, 1, 1, -1, 1, -1],
  [3, -1, -1, 3, 1, -1, 1, -1, 0, 0],
  [3, -1, -1, 3, -1, 1, -1, 1, 0, 0],
  [3, 1, -1, -3, 1, 1, -1, -1, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [3, 1, -1, -3, -1, -1, 1, 1, 0, 0],
  [2, 2, 2, 2, 0, 0, 0, 0, -1, -1],
  [1, 1, 1, 1, -1, -1, -1, -1, 1, 1],
];

function relative() {
  // The induced signs are constant down each column relative to the
  // signed-permutation characters. They cancel in the IC pairing.
  const a = q.sub(1),
    b = q.add(1),
    c = q.pow(2).add(1);
  const orders = [
    a.pow(3),
    a.pow(2).mul(b),
    a.mul(b.pow(2)),
    b.pow(3),
    a.pow(2).mul(b),
    a.mul(c),
    a.mul(b.pow(2)),
    b.mul(c),
    q.pow(3).sub(1),
    q.pow(3).add(1),
  ];
  const product = q.pow(2).sub(1).mul(q.pow(4).sub(1)).mul(q.pow(6).sub(1));
  const weyl = {
    order: 48n,
    classSizes: [1, 3, 3, 1, 6, 6, 6, 6, 8, 8].map(BigInt),
    characters: inductions.map((r) => r.map(BigInt)),
    gradedRegular: orders.map((p) => product.divExact(p)),
  };
  const block = springerGreenBlock({
    rank: 7,
    positiveRoots: 63,
    relativeRank: 3,
    relativePositiveRoots: 9,
    weyl,
    dimensions: positive.map((i) => dimensions[i]),
  });
  return Object.freeze(
    block.X.map((r) =>
      Object.freeze(
        marks.map(({ first, offset }) => {
          const index = positive.indexOf(first);
          if (index === -1) {
            return ZERO;
          }
          const v = rationalValue(r[index]);
          return v.numerator
            .divExact(v.denominator)
            .shift(2)
            .mul((-1) ** offset);
        }),
      ),
    ),
  );
}

type Table = readonly (readonly ValuePolynomial[])[];
/** Ordinary Green data on the 72 rational unipotent classes, shared by both isogenies. */
export interface EvenE7Green {
  /** The component is relative to a split representative or the indicated Mizuno origin. */
  readonly marks: readonly {
    readonly name: string;
    readonly label: string;
    readonly component: string;
  }[];
  /** Characteristic polynomials in split Weyl order. Six pairs have equal order. */
  readonly torusOrders: readonly Poly[];
  /** Principal torus Green polynomials in the order of Lübeck's GreenE7char2.g. */
  readonly green: Table;
  /** Unipotent class lengths, with the component weights included. */
  readonly classSizes: readonly Fraction[];
  /** Coefficients of the 76 ordinary unipotent rows in the 60 torus inductions. */
  readonly traces: readonly (readonly number[])[];
  /** Uniform projections of all ordinary unipotent rows. */
  readonly principal: Table;
  /** Almost rows 61 through 70 on the signed fibres, with both signs. */
  readonly intermediate: Table;
}
let data: EvenE7Green | undefined;

/**
 * Compute the two Springer blocks of split E₇ over every field of characteristic two.
 * Indices are zero based. The four regular marks use positive Lang powers of y₁.
 * @example evenE7Green().intermediate[9][68].toString(); // 'q^2'
 */
export function evenE7Green(): EvenE7Green {
  data ??= Object.freeze({
    marks,
    ...principalBlock(support, dimensions, marks, signRows),
    intermediate: relative(),
  });
  return data;
}
