// Triality preferred characters and Fourier conventions follow MIT Chevie.jl tbl/weyl3d4.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, ZERO, q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { partitionName } from '../../classical/characters/PartitionNames.js';
import { Rational } from '../../../algebra/Rational.js';
import type { Bipartition } from '../../classical/characters/ClassicalSymbols.js';
import type { WeylCharacterData } from '../../green/GreenKernel.js';

interface TrialityCharacterData extends WeylCharacterData {
  readonly classNames: readonly string[];
  readonly characterNames: readonly string[];
  readonly characterParameters: readonly Bipartition[];
  readonly fakeDegrees: readonly LaurentPolynomial[];
}

const parameters: readonly Bipartition[] = [
  [[], [4]],
  [[], [1, 1, 1, 1]],
  [[], [2, 2]],
  [[1, 1], [2]],
  [[1], [3]],
  [[1], [1, 1, 1]],
  [[1], [2, 1]],
].map(([a, b]) => Object.freeze([Object.freeze(a), Object.freeze(b)] as const));
const names = Object.freeze(['C3', '~A2', 'C3+A1', '~A2+A1', 'F4', '~A2+A2', 'F4(a1)']);
const characters = Object.freeze(
  [
    [1, 1, 1, 1, 1, 1, 1],
    [-1, 1, 1, -1, 1, 1, 1],
    [0, 2, 2, 0, -1, -1, -1],
    [0, 0, 0, 0, -1, 3, 3],
    [1, 1, -1, -1, 0, -2, 2],
    [-1, 1, -1, 1, 0, -2, 2],
    [0, 2, -2, 0, 0, 2, -2],
  ].map((row) => Object.freeze(row.map(BigInt))),
);
const fakeDegrees = Object.freeze([
  ONE,
  q.pow(12),
  q.pow(4).add(q.pow(8)),
  q.pow(6).mul(2).sub(q.pow(4)).sub(q.pow(8)),
  q.sub(q.pow(3)).add(q.pow(5)),
  q.pow(7).sub(q.pow(9)).add(q.pow(11)),
  q.pow(3).add(q.pow(9)),
]);
let characterData: TrialityCharacterData | undefined;

/**
 * Preferred graded Frobenius traces for the seven principal almost characters.
 * Standalone metadata reads these exact polynomials directly; its eighth,
 * nonprincipal almost-character slot has fake degree zero.
 */
export function trialityFakeDegrees(): readonly LaurentPolynomial[] {
  return fakeDegrees;
}

/** Preferred extensions on the seven triality Weyl-coset classes, in CHEVIE order. */
export function trialityCharacterData(): TrialityCharacterData {
  if (characterData !== undefined) {
    return characterData;
  }

  characterData = Object.freeze({
    classNames: names,
    characterNames: Object.freeze(
      parameters.map((pair) => `${partitionName(pair[0])}.${partitionName(pair[1])}`),
    ),
    characterParameters: parameters,
    fakeDegrees,
    characters,
    classSizes: Object.freeze([48n, 16n, 16n, 48n, 48n, 8n, 8n]),
    order: 192n,
    // Fake degrees are graded Frobenius traces. Multiplication by the sign
    // character changes det(1-q*wF) to the kernel's det(q-wF) convention.
    gradedRegular: Object.freeze(
      names.map((_, c) =>
        fakeDegrees
          .reduce((sum, f, i) => sum.add(f.mul(characters[i][c])), ZERO)
          .mul(characters[1][c]),
      ),
    ),
  });

  return characterData;
}

/** Named unipotent rows; the first seven almost characters form the principal series. */
export const trialityUnipotentNames: readonly string[] = Object.freeze([
  'phi1,0',
  'phi1,6',
  'phi2,2',
  '^3D4[1]',
  "phi1,3'",
  "phi1,3''",
  'phi2,1',
  '^3D4[-1]',
]);

/**
 * Actual-character rows and almost-character columns. Four singleton families
 * have identity pairing; the family (phi2,1, 3D4[1], phi2,2, 3D4[-1]) uses
 * the exact Fourier matrix of the double of C2. In characteristic two its
 * final almost column receives the normalized cuspidal Springer function.
 */
export function trialityFourier(): readonly (readonly Rational[])[] {
  const result = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => new Rational(0)));

  for (const i of [0, 1, 4, 5]) {
    result[i][i] = new Rational(1);
  }

  const family = [6, 3, 2, 7];
  const pairing = [
    [1, 1, 1, 1],
    [1, 1, -1, -1],
    [1, -1, 1, -1],
    [1, -1, -1, 1],
  ];

  for (let i = 0; i < family.length; i++) {
    for (let j = 0; j < family.length; j++) {
      result[family[i]][family[j]] = new Rational(pairing[i][j], 2);
    }
  }

  return Object.freeze(result.map((row) => Object.freeze(row)));
}
