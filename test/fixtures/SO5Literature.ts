import type { EigenvalueExpression, OddOrthogonalJordanProfile } from '../../src/index.js';
import type { ExactIntegerPolynomialData } from './canonical.ts';
import { breedingSiegelReference } from './BreedingTable9.ts';

/** Published character entries and the independently matched algebraic vector representation. */
export const so5LiteratureReference = Object.freeze({
  characterSource: breedingSiegelReference,
  vectorSource: 'https://arxiv.org/pdf/0711.3849v1#page=9',
  vectorDOI: 'https://doi.org/10.1007/BF02773460',
  vectorResult: 'Zinoviev, I.2, equation (3) and Lemma 1.2',
  vectorPDFSHA256: '87a443536cb60d6f3a824cbabc47092f4f2b02044e2063165978a4e9a3f75aca',
  characteristic: 'odd',
  sourceTorusWord: [0, 1, 0] as const,
  targetTorusWord: [0] as const,
  characterDomain: 'psi^2 != 1; chi arbitrary',
});

/**
 * Source diag(A,B,m/B,m/A) acts on Zinoviev's five basis vectors with
 * eigenvalues (AB/m,B/A,1,A/B,m/(AB)). Rows below are the first two
 * characters in the native GSp X basis, not a rational lattice replacement.
 */
export const so5QuotientWeights = [
  [1, -1, -1],
  [0, 1, -1],
] as const;

/** Scalar cI4 is (2,1,1) in the native GSp cocharacter basis. */
export const so5ScalarCocharacter = [[2], [1], [1]] as const;

/** Image coordinates in the orbit basis (z,z^q,m): x=z/z^q, y=m/N(z). */
export const so5TorusPullback = [
  [1, -1, 0],
  [-1, -1, 1],
] as const;

/** One source class, its exact connected label and literal orthogonal expectations. */
export interface SO5LiteratureRow {
  readonly sourceClass: 'D2' | 'D5';
  readonly profile: OddOrthogonalJordanProfile;
  readonly plusPartition: readonly number[];
  readonly coefficient: ExactIntegerPolynomialData;
  readonly centralizer: ExactIntegerPolynomialData;
}

// Put x=a/a^q, where a=gamma^k*vartheta^i and N(a)=mu in Breeding.
// The source ranges exclude x=+/-1. The D5 Jordan pair maps to Sym^2(J2),
// a regular J3 on the +1 space in every odd characteristic.
export const so5LiteratureRows: readonly SO5LiteratureRow[] = [
  {
    sourceClass: 'D2',
    profile: {
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      plusOne: { rank: 1, unipotentLabel: '11' },
    },
    plusPartition: [1, 1, 1],
    coefficient: { valuation: 0, coefficients: ['1', '1'] },
    centralizer: { valuation: 1, coefficients: ['-1', '-1', '1', '1'] },
  },
  {
    sourceClass: 'D5',
    profile: {
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      plusOne: { rank: 1, unipotentLabel: '2' },
    },
    plusPartition: [3],
    coefficient: { valuation: 0, coefficients: ['1'] },
    centralizer: { valuation: 1, coefficients: ['1', '1'] },
  },
];

/** Literal theta(x,1) and theta(x^-1,1); the two torus points remain separate. */
export const so5LiteratureArguments: readonly (readonly EigenvalueExpression[])[] = [
  [
    { kind: 'eigenvalue', name: 'x1', degree: 2 },
    { kind: 'constant', value: 1 },
  ],
  [
    { kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent: -1 },
    { kind: 'constant', value: 1 },
  ],
];
