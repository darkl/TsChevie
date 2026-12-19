// Mathematical coefficients from Deriziotis–Michler (1987), Theorem 4.3,
// Table 4.4, via the independent GenericCharacterTables.jl references.
// Pinned reference 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// data/Tables/3D4/{3D4.0,3D4.11,3D4.13}.jl, family [14,0].
// No upstream implementation is used by the runtime or expected expressions.

/** One independently stored polynomial, with native and published column marks. */
export interface TrialityToralOracleColumn {
  readonly native: string;
  /** Two entries mean that this equal-valued pair is not individually matched here. */
  readonly published: readonly string[];
  readonly coefficients: readonly bigint[];
}

/** Constant-first coefficients of the degree (q^6-1)^2. */
export const trialityToralDegree: readonly bigint[] = [
  1n,
  0n,
  0n,
  0n,
  0n,
  0n,
  -2n,
  0n,
  0n,
  0n,
  0n,
  0n,
  1n,
];

/** Exact generic odd-characteristic column, with the uniquely ordered 3311 pair. */
export const trialityOddToralColumn: readonly TrialityToralOracleColumn[] = [
  { native: '11111111', published: ['u_0'], coefficients: trialityToralDegree },
  { native: '221111', published: ['u_1'], coefficients: [1n, 0n, 0n, 0n, 0n, 0n, -1n] },
  { native: '3221', published: ['u_2'], coefficients: [1n, 0n, 0n, 0n, -1n] },
  { native: '3311(11)', published: ['u_3'], coefficients: [1n, 0n, 0n, -1n] },
  { native: '3311(2)', published: ['u_4'], coefficients: [1n, 0n, 0n, 1n] },
  { native: '53', published: ['u_5'], coefficients: [1n] },
  { native: '71', published: ['u_6'], coefficients: [1n] },
];

/** Characteristic-two column. The equal regular pair retains both native marks. */
export const trialityEvenToralColumn: readonly TrialityToralOracleColumn[] = [
  { native: '11111111', published: ['u_0'], coefficients: trialityToralDegree },
  { native: '(22)1111', published: ['u_1'], coefficients: [1n, 0n, 0n, 0n, 0n, 0n, -1n] },
  { native: '2222', published: ['u_2'], coefficients: [1n, 0n, 0n, 0n, -1n] },
  { native: '3311(11)', published: ['u_3'], coefficients: [1n, 0n, 0n, -1n] },
  { native: '3311(2)', published: ['u_4'], coefficients: [1n, 0n, 0n, 1n] },
  { native: '44', published: ['u_5'], coefficients: [1n] },
  { native: '62(11)', published: ['u_6', 'u_7'], coefficients: [1n] },
  { native: '62(2)', published: ['u_6', 'u_7'], coefficients: [1n] },
];

/** Coefficients and dual exponents for [12,0] on [4,*], checked in all three pinned tables. */
export const trialitySplitA2ToralCoefficients: readonly (readonly bigint[])[] = [
  [1n, -1n, -1n, 1n],
  [1n, -1n],
  [1n],
];

/** Independent [13,0] on [9,*] coefficients; these are actual ordinary values, with positive degree. */
export const trialityUnitaryA2ToralCoefficients: readonly (readonly bigint[])[] = [
  [1n, 1n, -1n, -1n],
  [1n, 1n],
  [1n],
];

/** A polynomial pair (coefficient of k, coefficient of l) in the published exponent a(k,l)/M. */
export type TrialityDualPhasePair = readonly [readonly bigint[], readonly bigint[]];

/** Eight independent formal character monomials in row [12,0], columns [4,0..2]. */
export const trialitySplitA2ToralPhases: readonly TrialityDualPhasePair[] = [
  [[1n], [1n]],
  [[-1n], [-1n]],
  [[1n], [-1n]],
  [[-1n], [1n]],
  [[1n], [-1n, -2n]],
  [[-1n, -2n], [-1n]],
  [[1n, 2n], [1n]],
  [[-1n], [1n, 2n]],
];

/** Eight independent formal monomials in row [13,0], columns [9,0..2], with inverse-q transport. */
export const trialityUnitaryA2ToralPhases: readonly TrialityDualPhasePair[] = [
  [[1n], [1n]],
  [[-1n], [-1n]],
  [[1n], [-1n]],
  [[-1n], [1n]],
  [[1n], [-1n, 2n]],
  [[-1n, 2n], [-1n]],
  [[1n, -2n], [1n]],
  [[-1n], [1n, -2n]],
];
