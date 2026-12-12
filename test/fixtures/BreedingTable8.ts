/**
 * Mathematical values transcribed from J. Breeding II, arXiv:1104.0705v2
 * (24 April 2016), section 4.2, Table 8, printed page 22. Class matrices
 * are in Table 1, printed page 9; torus coordinates are defined in (1).
 * https://arxiv.org/pdf/1104.0705v2#page=22
 * These are formal character monomials, not sampled character values.
 */
export const breedingBorelReference = Object.freeze({
  source: 'https://arxiv.org/pdf/1104.0705v2',
  version: 'arXiv:1104.0705v2, 2016-04-24',
  table: 8,
  section: '4.2',
  printedPage: 22,
  characteristic: 'odd',
  torusWord: [] as readonly number[],
  characters: ['chi1', 'chi2', 'sigma'] as const,
  eigenvalueBasis: ['z', 'r', 's'] as const,
});

/** Powers on (z,r,s) in one unevaluated multiplicative character. */
export type BreedingEigenvaluePowers = readonly [number, number, number];

/** Ordered chi1, chi2 and sigma monomial; the characters remain independent. */
export type BreedingCharacterPowers = readonly [
  BreedingEigenvaluePowers,
  BreedingEigenvaluePowers,
  BreedingEigenvaluePowers,
];

/** Canonical integer q polynomial, using the library's exact coefficient schema. */
export interface BreedingQPolynomial {
  readonly valuation: number;
  readonly coefficients: readonly string[];
}

/** Expanded row of Table 8, with literal monomials and exact polynomial coefficients. */
export interface BreedingBorelRow {
  readonly row: 'C1' | 'C3';
  readonly coefficient: BreedingQPolynomial;
  readonly monomials: readonly BreedingCharacterPowers[];
}

// z=gamma^k, r=gamma^i. Expand chi1(z)*chi2(z)*sigma(z^2*r)
// times (1+chi1(r)*chi2(r)+chi1(r)+chi2(r)), without evaluating a character.
const c13: readonly BreedingCharacterPowers[] = [
  [
    [1, 0, 0],
    [1, 0, 0],
    [2, 1, 0],
  ],
  [
    [1, 1, 0],
    [1, 1, 0],
    [2, 1, 0],
  ],
  [
    [1, 1, 0],
    [1, 0, 0],
    [2, 1, 0],
  ],
  [
    [1, 0, 0],
    [1, 1, 0],
    [2, 1, 0],
  ],
];

export const breedingBorelRows: readonly BreedingBorelRow[] = [
  { row: 'C1', coefficient: { valuation: 0, coefficients: ['1', '1'] }, monomials: c13 },
  { row: 'C3', coefficient: { valuation: 0, coefficients: ['1'] }, monomials: c13 },
];
