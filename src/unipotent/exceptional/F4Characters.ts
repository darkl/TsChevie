// F4 Weyl character data follow MIT Chevie.jl src/tbl/weylf4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ZERO, q, type LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import type { WeylCharacterData } from '../green/GreenKernel.js';
import { characters, classNames, classSizes } from './F4WeylTable.js';

interface F4CharacterData extends WeylCharacterData {
  readonly classNames: readonly string[];
  readonly characterNames: readonly string[];
}
/** Alvis-Carter principal labels shared by Weyl and unipotent records, without constructing a table. */
export const f4WeylCharacterNames = Object.freeze([
  'phi1,0',
  "phi1,12''",
  "phi1,12'",
  'phi1,24',
  "phi2,4''",
  "phi2,16'",
  "phi2,4'",
  "phi2,16''",
  'phi4,8',
  'phi9,2',
  "phi9,6''",
  "phi9,6'",
  'phi9,10',
  "phi6,6'",
  "phi6,6''",
  'phi12,4',
  'phi4,1',
  "phi4,7''",
  "phi4,7'",
  'phi4,13',
  "phi8,3''",
  "phi8,9'",
  "phi8,3'",
  "phi8,9''",
  'phi16,5',
]);

// Sparse fake degrees: [exponent, coefficient], in the same Alvis-Carter row order.
const fakeDegreeTerms: readonly (readonly (readonly [number, bigint])[])[] = [
  [[0, 1n]],
  [[12, 1n]],
  [[12, 1n]],
  [[24, 1n]],
  [
    [4, 1n],
    [8, 1n],
  ],
  [
    [16, 1n],
    [20, 1n],
  ],
  [
    [4, 1n],
    [8, 1n],
  ],
  [
    [16, 1n],
    [20, 1n],
  ],
  [
    [8, 1n],
    [12, 2n],
    [16, 1n],
  ],
  [
    [2, 1n],
    [4, 1n],
    [6, 2n],
    [8, 1n],
    [10, 2n],
    [12, 1n],
    [14, 1n],
  ],
  [
    [6, 1n],
    [8, 1n],
    [10, 2n],
    [12, 1n],
    [14, 2n],
    [16, 1n],
    [18, 1n],
  ],
  [
    [6, 1n],
    [8, 1n],
    [10, 2n],
    [12, 1n],
    [14, 2n],
    [16, 1n],
    [18, 1n],
  ],
  [
    [10, 1n],
    [12, 1n],
    [14, 2n],
    [16, 1n],
    [18, 2n],
    [20, 1n],
    [22, 1n],
  ],
  [
    [6, 1n],
    [8, 1n],
    [12, 2n],
    [16, 1n],
    [18, 1n],
  ],
  [
    [6, 1n],
    [8, 1n],
    [12, 2n],
    [16, 1n],
    [18, 1n],
  ],
  [
    [4, 1n],
    [8, 2n],
    [10, 2n],
    [12, 2n],
    [14, 2n],
    [16, 2n],
    [20, 1n],
  ],
  [
    [1, 1n],
    [5, 1n],
    [7, 1n],
    [11, 1n],
  ],
  [
    [7, 1n],
    [11, 1n],
    [13, 1n],
    [17, 1n],
  ],
  [
    [7, 1n],
    [11, 1n],
    [13, 1n],
    [17, 1n],
  ],
  [
    [13, 1n],
    [17, 1n],
    [19, 1n],
    [23, 1n],
  ],
  [
    [3, 1n],
    [5, 1n],
    [7, 1n],
    [9, 2n],
    [11, 1n],
    [13, 1n],
    [15, 1n],
  ],
  [
    [9, 1n],
    [11, 1n],
    [13, 1n],
    [15, 2n],
    [17, 1n],
    [19, 1n],
    [21, 1n],
  ],
  [
    [3, 1n],
    [5, 1n],
    [7, 1n],
    [9, 2n],
    [11, 1n],
    [13, 1n],
    [15, 1n],
  ],
  [
    [9, 1n],
    [11, 1n],
    [13, 1n],
    [15, 2n],
    [17, 1n],
    [19, 1n],
    [21, 1n],
  ],
  [
    [5, 1n],
    [7, 2n],
    [9, 2n],
    [11, 3n],
    [13, 3n],
    [15, 2n],
    [17, 2n],
    [19, 1n],
  ],
];

let data: F4CharacterData | undefined;
let fakeDegrees: readonly LaurentPolynomial[] | undefined;

/**
 * The 25 coinvariant fake degrees in Alvis-Carter order, computed directly from
 * the stored sparse polynomials. Reading them constructs no Weyl character table
 * or Springer factors, so standalone unipotent records remain independent.
 */
export function f4FakeDegrees(): readonly LaurentPolynomial[] {
  fakeDegrees ??= Object.freeze(
    fakeDegreeTerms.map((terms) =>
      terms.reduce(
        (sum, [exponent, coefficient]) => sum.add(q.pow(exponent).mul(coefficient)),
        ZERO,
      ),
    ),
  );

  return fakeDegrees;
}

/**
 * Exact W(F4) characters and determinant-twisted graded-regular polynomials.
 * Character rows retain Alvis-Carter order; class columns retain Carter order.
 * Multiplying the fake-degree trace by the determinant character gives
 * prod(q^d-1)/det(q-w), the shared Green kernel convention.
 * Construction is deferred until a Green or ICC capability requests Weyl data.
 */
export function f4CharacterData(): F4CharacterData {
  if (data !== undefined) {
    return data;
  }

  const fakeDegrees = f4FakeDegrees();
  data = Object.freeze({
    classNames,
    characterNames: f4WeylCharacterNames,
    characters,
    classSizes,
    order: 1152n,
    gradedRegular: Object.freeze(
      classNames.map((_, c) =>
        fakeDegrees
          .reduce((sum, value, i) => sum.add(value.mul(characters[i][c])), ZERO)
          .mul(characters[3][c]),
      ),
    ),
  });

  return data;
}
