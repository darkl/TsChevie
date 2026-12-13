import type { EigenvalueExpression } from '../../src/index.js';
import type { ExactIntegerPolynomialData } from './canonical.ts';

/**
 * Literature-derived Deligne–Lusztig values from Breeding's Siegel-induction
 * Table 9, D2/D5 (printed p.23). The table gives pi_Lambda ⋊ sigma;
 * R_T^G = -(pi_Lambda ⋊ sigma), and chi_pi(a) = -Lambda(a)-Lambda(a^q).
 * The two signs cancel. No Green provider supplies these expected entries.
 */
export const breedingSiegelReference = Object.freeze({
  source: 'https://arxiv.org/pdf/1104.0705v2#page=23',
  version: 'arXiv:1104.0705v2, 2016-04-24',
  pdfSHA256: '427b8e96c23e6d1273269b293f6d8f7bf07f2e54848b63315186c76b041f09a3',
  table: 9,
  section: '4.3',
  printedPage: 23,
  classTable: 'Table 1, printed p.9',
  generatorSection: '2, printed p.3',
  characteristic: 'odd',
  torusWord: [0, 1, 0] as const,
  characters: ['Lambda', 'sigma'] as const,
  characterDomain: 'Lambda^q != Lambda; sigma arbitrary',
  gl2CuspidalSign: -1,
  deligneLusztigInductionSign: -1,
  signSource: 'https://masaooi.github.io/DL.pdf',
  signResults: 'Lemma 2.14(4), Exercise 8.9, Theorem 9.13, Proposition 11.14',
});

/** Powers of the formal variables (a,mu); N(a)=mu identifies a^q with mu/a. */
export type BreedingSiegelPowers = readonly [number, number];

/** Independent Lambda and sigma powers; the multiplier character is retained once. */
export type BreedingSiegelCharacterPowers = readonly [BreedingSiegelPowers, BreedingSiegelPowers];

/** Literal Table 9 coefficient after, and before, the negative cuspidal conversion. */
export interface BreedingSiegelRow {
  readonly row: 'D2' | 'D5';
  readonly unipotent: 'identity' | 'regular';
  readonly coefficient: ExactIntegerPolynomialData;
  readonly cuspidalInductionCoefficient: ExactIntegerPolynomialData;
}

// a=gamma^k*vartheta^i, gamma=vartheta^(q+1), mu=gamma^(2k+i).
// Table 1 D2 has spectrum (a,a^q,a,a^q). D5 has one size-two
// Jordan block on each eigenspace. Both have a^q=mu/a != a.
export const breedingSiegelRows: readonly BreedingSiegelRow[] = [
  {
    row: 'D2',
    unipotent: 'identity',
    coefficient: { valuation: 0, coefficients: ['1', '1'] },
    cuspidalInductionCoefficient: { valuation: 0, coefficients: ['-1', '-1'] },
  },
  {
    row: 'D5',
    unipotent: 'regular',
    coefficient: { valuation: 0, coefficients: ['1'] },
    cuspidalInductionCoefficient: { valuation: 0, coefficients: ['-1'] },
  },
];

// Lambda(a)*sigma(mu), Lambda(a^q)*sigma(mu), with a^q=mu/a.
export const breedingSiegelMonomials: readonly BreedingSiegelCharacterPowers[] = [
  [
    [1, 0],
    [0, 1],
  ],
  [
    [-1, 1],
    [0, 1],
  ],
];

/** Source arguments before the norm relation is applied; neither character is evaluated. */
export const breedingSiegelSourceArguments: readonly (readonly EigenvalueExpression[])[] = [
  [
    { kind: 'eigenvalue', name: 'a', degree: 2 },
    { kind: 'eigenvalue', name: 'mu', degree: 1 },
  ],
  [
    { kind: 'frobenius', value: { kind: 'eigenvalue', name: 'a', degree: 2 }, power: 1 },
    { kind: 'eigenvalue', name: 'mu', degree: 1 },
  ],
];

/** Positive-degree GL2 cuspidal character, from Oï Lemma 2.14(1),(4). */
export const breedingGL2CuspidalReference = Object.freeze({
  degree: { valuation: 0, coefficients: ['-1', '1'] } as ExactIntegerPolynomialData,
  ellipticCoefficient: { valuation: 0, coefficients: ['-1'] } as ExactIntegerPolynomialData,
  ellipticArguments: [
    [{ kind: 'eigenvalue', name: 'a', degree: 2 }],
    [{ kind: 'frobenius', value: { kind: 'eigenvalue', name: 'a', degree: 2 }, power: 1 }],
  ] as readonly (readonly EigenvalueExpression[])[],
});
