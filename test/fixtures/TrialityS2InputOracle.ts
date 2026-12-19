// Independent entries of Deriziotis–Michler Table 4.4, pinned via GenericCharacterTables.jl
// 7b4e6e01d00786141c33dd44b4b195c7f937d322, 3D4.11 and 3D4.13, rows [2,0..3].
// Both odd-q regimes give the same formulas on all columns below.

/** Native labels matched to the published unipotent classes u0..u6. */
export const trialityS2UnipotentLabels = [
  '11111111',
  '221111',
  '3221',
  '3311(11)',
  '3311(2)',
  '53',
  '71',
] as const;

/** Constant-first coefficients, in degree order D*(1,q,q^3,q^4), on those seven classes. */
export const trialityS2UnipotentCoefficients: readonly (readonly (readonly bigint[])[])[] = [
  [
    [1n, 0n, 0n, 0n, 1n, 0n, 0n, 0n, 1n],
    [1n, 0n, 0n, 0n, 1n],
    [1n, 0n, 0n, 0n, 1n],
    [1n],
    [1n],
    [1n],
    [1n],
  ],
  [
    [0n, 1n, 0n, 0n, 0n, 1n, 0n, 0n, 0n, 1n],
    [0n, 1n],
    [0n, 1n, 0n, 1n],
    [0n, 1n, 1n, 1n],
    [0n, 1n, -1n, 1n],
    [0n, 1n],
    [],
  ],
  [
    [0n, 0n, 0n, 1n, 0n, 0n, 0n, 1n, 0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 1n, 0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 1n],
    [],
    [],
  ],
  [
    [0n, 0n, 0n, 0n, 1n, 0n, 0n, 0n, 1n, 0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 0n, 1n],
    [],
    [],
    [],
    [],
  ],
];

/** Regular h6/h15: the three phases eta3(a), eta1(b), eta3(a)*eta1(b).
 * Here eta_d is the quadratic character on the cyclic return torus over q^d. */
export const trialityS2RegularPhasePairs = [
  [1, 0],
  [0, 1],
  [1, 1],
] as const;
/** Row signs on the regular torus families [6,0], [8,0], [11,0], [15,0]. */
export const trialityS2RegularSigns = [
  { family: 6, coefficients: [1, 1, 1, 1] },
  { family: 8, coefficients: [1, -1, 1, -1] },
  { family: 11, coefficients: [1, 1, -1, -1] },
  { family: 15, coefficients: [1, -1, -1, 1] },
] as const;

/** The three remaining regular torus families are exact zero columns in both odd-q references. */
export const trialityS2RegularMisses = [12, 13, 14] as const;
