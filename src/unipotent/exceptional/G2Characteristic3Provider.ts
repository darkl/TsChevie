// Characteristic-3 G2 character sheaves, classes, and Springer conventions follow
// Chevie.jl src/Ucl.jl and src/tbl/weylg2.jl (Meinolf Geck and Jean Michel).
// The Fourier matrix follows src/Families.jl.
// Copyright (c) 2025 Jean Michel and contributors (MIT); see LICENSES/Chevie.jl.txt.
import { CyclotomicLaurentPolynomial } from '../../algebra/CyclotomicLaurentPolynomial.js';
import { zeta3 } from '../../algebra/Cyclotomic3.js';
import { q as integerQ, ONE } from '../../algebra/LaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../../algebra/Matrix.js';
import type { FiniteField } from '../FiniteField.js';
import type { UnipotentFamily } from '../UnipotentFamily.js';
import { weylCharacters, fourier, unipotentRowNames, CYCLOTOMIC_G2_MESSAGE } from './G2Provider.js';

const q = CyclotomicLaurentPolynomial.of(integerQ),
  zero = CyclotomicLaurentPolynomial.of(0),
  one = CyclotomicLaurentPolynomial.of(1);
// Six principal rows followed by the three rank-zero Springer series.
// Component-group characters of C2 and C3 expand the rational-class columns.
const X = [
  [one, one, one, one, one, one, one, one, one],
  [q.pow(6), zero, zero, zero, zero, zero, zero, zero, zero],
  [q.pow(3), zero, zero, zero, zero, zero, zero, zero, q.pow(3)],
  [q.pow(3), q.pow(3), zero, zero, zero, zero, zero, zero, zero],
  [q.pow(5).add(q), q, q, q, q, zero, zero, zero, q],
  [q.pow(4).add(q.pow(2)), q.pow(2), q.pow(2), zero, zero, zero, zero, zero, q.pow(2)],
  [zero, zero, zero, q.pow(2), q.pow(2).neg(), zero, zero, zero, zero],
  [zero, zero, zero, zero, zero, q, q.mul(zeta3), q.mul(zeta3.conjugate()), zero],
  [zero, zero, zero, zero, zero, q, q.mul(zeta3.conjugate()), q.mul(zeta3), zero],
];

function combination(weights: readonly number[], column: number): CyclotomicLaurentPolynomial {
  return weights.reduce((sum, weight, i) => sum.add(X[i][column].mul(weight)), zero);
}

function rows<T>(data: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return Object.freeze(data.map((row) => Object.freeze([...row])));
}

const green = rows([
  ...Array.from({ length: 6 }, (_, j) =>
    Array.from({ length: 9 }, (_, c) =>
      combination(
        weylCharacters.map((row) => row[j]),
        c,
      ),
    ),
  ),
  ...X.slice(6),
]);
// Ucl.jl selects the Fourier rows via the Harish-Chandra series. The two
// regular C3 local systems occur in the reverse order of their Fourier rows.
const fourierRows = [0, 1, 2, 3, 4, 5, 7, 9, 8];
const unipotent = rows(
  Array.from({ length: 10 }, (_, j) =>
    Array.from({ length: 9 }, (_, c) =>
      combination(
        fourierRows.map((i) => fourier[i][j]),
        c,
      ).mul(new Rational(1, 6)),
    ),
  ),
);
const orderWithoutUnipotentPart = integerQ.pow(6).sub(1).mul(integerQ.pow(2).sub(1));
const subregularSize = new RationalLaurentPolynomial(
  integerQ.pow(2).mul(orderWithoutUnipotentPart),
  2,
);
const regularSize = new RationalLaurentPolynomial(
  integerQ.pow(4).mul(orderWithoutUnipotentPart),
  3,
);
const classSizes = Object.freeze([
  ONE,
  integerQ.pow(6).sub(1),
  orderWithoutUnipotentPart,
  subregularSize,
  subregularSize,
  regularSize,
  regularSize,
  regularSize,
  integerQ.pow(6).sub(1),
]);
const names = ['1', 'A1', '~A1', 'G2(a1)', 'G2', '(~A1)_3'];
const dimBu = [6, 3, 2, 1, 0, 3],
  componentOrders = [1, 1, 1, 2, 3, 1];
const geometricClasses = Object.freeze(
  names.map((name, i) =>
    Object.freeze({
      name,
      partition: Object.freeze([]),
      dimension: 12 - 2 * dimBu[i],
      dimBu: dimBu[i],
      componentGroupOrder: componentOrders[i],
    }),
  ),
);

/**
 * Characteristic-3 G2 data with six geometric classes and nine rational columns.
 * Regular C3 component characters require Q(zeta3) values; rational class sizes remain
 * rational polynomials. The rationalValues operation rejects implicit loss of this scalar domain.
 */
export class G2Characteristic3UnipotentFamily
  implements UnipotentFamily<CyclotomicLaurentPolynomial>
{
  readonly greenSeriesRowCounts = Object.freeze([6, 1, 1, 1]);
  readonly geometricClasses = geometricClasses;
  readonly rationalClasses = Object.freeze(
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
      [4, 0],
      [4, 1],
      [4, 2],
      [5, 0],
    ].map((pair) => Object.freeze(pair as [number, number])),
  );
  readonly columnNames = Object.freeze([
    '1',
    'A1',
    '~A1',
    'G2(a1)',
    'G2(a1)_(2)',
    'G2',
    'G2_(zeta3)',
    'G2_(zeta3^2)',
    '(~A1)_3',
  ]);
  readonly greenRowNames = Object.freeze([
    'A0',
    '~A1',
    'A1',
    'G2',
    'A2',
    'A1+~A1',
    'cuspidal',
    'cuspidal[zeta3]',
    'cuspidal[zeta3^2]',
  ]);
  readonly unipotentRowNames = unipotentRowNames;
  readonly classPartitions: Matrix = Object.freeze([]);
  readonly characterPartitions: Matrix = Object.freeze([]);
  readonly torusPartitions: Matrix = Object.freeze([]);
  readonly classSizes = classSizes;

  constructor() {
    Object.freeze(this);
  }

  table(kind: 'green' | 'unipotent') {
    if (kind === 'green') {
      return green;
    } else {
      return unipotent;
    }
  }

  /** Retain the cyclotomic table capability; rationalValues rejects scalar loss separately. */
  valueProvider(): this {
    return this;
  }

  rationalValues(): never {
    throw new RangeError(CYCLOTOMIC_G2_MESSAGE);
  }

  residue(): undefined {
    return undefined;
  }

  validateField(field: FiniteField): void {
    if (field.characteristic !== 3) {
      throw new RangeError('G2 characteristic-3 tables require a field of characteristic 3');
    }
  }
}
