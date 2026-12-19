// Mathematical entries of Deriziotis–Michler Table 4.4, pinned GenericCharacterTables.jl
// revision 7b4e6e01d00786141c33dd44b4b195c7f937d322, 3D4.11 and 3D4.13.
// Both files give identical involution columns. 3D4.0 has no [2,*] semisimple stratum.
// Coefficients below are stored independently of runtime Green and Fourier calculations.

/** Native global row order, matched to the named published unipotent characters. */
export const involutionCharacterNames: readonly string[] = [
  'phi1,0',
  'phi1,6',
  'phi2,2',
  '^3D4[1]',
  "phi1,3'",
  "phi1,3''",
  'phi2,1',
  '^3D4[-1]',
];

/** Twice every ordinary value, constant-first, on [2,0..4] in each row's declared order. */
export const involutionUnipotentTwice: readonly (readonly (readonly bigint[])[])[] = [
  [[2n], [2n], [2n], [2n], [2n]],
  [[0n, 0n, 0n, 0n, 2n], [], [], [], []],
  [
    [1n, 1n, 0n, 1n, 1n],
    [1n, 0n, 0n, 1n],
    [1n, 1n],
    [1n, 0n, -1n],
    [1n, 0n, 1n],
  ],
  [
    [-1n, 1n, 0n, 1n, -1n],
    [-1n, 0n, 0n, 1n],
    [-1n, 1n],
    [-1n, 0n, -1n],
    [-1n, 0n, 1n],
  ],
  [[0n, 2n], [], [0n, 2n], [], []],
  [[0n, 0n, 0n, 2n], [0n, 0n, 0n, 2n], [], [], []],
  [
    [1n, 1n, 0n, 1n, 1n],
    [1n, 0n, 0n, 1n],
    [1n, 1n],
    [1n, 0n, 1n],
    [1n, 0n, -1n],
  ],
  [
    [-1n, 1n, 0n, 1n, -1n],
    [-1n, 0n, 0n, 1n],
    [-1n, 1n],
    [-1n, 0n, 1n],
    [-1n, 0n, -1n],
  ],
];

/** One exact regular toral family on the same five columns, including the irreducible sign. */
export interface InvolutionToralOracle {
  readonly family: 6 | 8 | 11 | 15;
  readonly torusOrder: readonly bigint[];
  readonly points: number;
  readonly coefficients: readonly (readonly bigint[])[];
}

/** The common theta sum has three order-two points for 6/15, one for the coupled cyclic 8/11 tori. */
export const involutionToralOracle: readonly InvolutionToralOracle[] = [
  {
    family: 6,
    torusOrder: [1n, -1n, 0n, -1n, 1n],
    points: 3,
    coefficients: [[1n, 1n, 0n, 1n, 1n], [1n, 0n, 0n, 1n], [1n, 1n], [1n], [1n]],
  },
  {
    family: 8,
    torusOrder: [-1n, -1n, 0n, 1n, 1n],
    points: 1,
    coefficients: [[-1n, 1n, 0n, -1n, 1n], [-1n, 0n, 0n, -1n], [-1n, 1n], [-1n], [-1n]],
  },
  {
    family: 11,
    torusOrder: [-1n, 1n, 0n, -1n, 1n],
    points: 1,
    coefficients: [[-1n, -1n, 0n, 1n, 1n], [-1n, 0n, 0n, 1n], [-1n, -1n], [-1n], [-1n]],
  },
  {
    family: 15,
    torusOrder: [1n, 1n, 0n, 1n, 1n],
    points: 3,
    coefficients: [[1n, -1n, 0n, -1n, 1n], [1n, 0n, 0n, -1n], [1n, -1n], [1n], [1n]],
  },
];

/** Independent CTblLib 1.3.11, ctotwis1.tbl: 3D4(3), degree-3942 row (row 3).
 * File SHA256 c98913edec288dfcc671ea20a1beb48099ed63595fd1cc5e871b447db96fc8c2.
 * Himstedt A.11–12 fixes the ordered fusion; the square map distinguishes the two columns. */
export const involutionQ3Companion = [
  {
    index: 3,
    column: 11,
    squareColumn: 5,
    squareLabel: '3311(11)',
    centralizer: 162n,
    squareCentralizer: 170586n,
    value: -5n,
  },
  {
    index: 4,
    column: 12,
    squareColumn: 6,
    squareLabel: '3311(2)',
    centralizer: 162n,
    squareCentralizer: 91854n,
    value: 4n,
  },
] as const;
