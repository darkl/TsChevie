// Independent mathematical entries of Deriziotis–Michler, Theorem 4.3 / Table 4.4.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322:
// 3D4.0, 3D4.11 and 3D4.13, columns [3,0], [3,1], [7,0], [7,1].
// Constant-first exact coefficients; no runtime Green or series helper supplies these values.

/** Four source columns: split-center identity/regular, then nonsplit-center identity/regular. */
export type TrialityA1ClassCoefficients = readonly [
  readonly bigint[],
  readonly bigint[],
  readonly bigint[],
  readonly bigint[],
];

// GenericCharacterTables.jl, revision and columns above, rows [1,0..7] in charinfo order.
// The three tables agree. For odd q see also Himstedt, Table A.35, matching rows by degree.
export const trialityA1UnipotentRows: readonly {
  readonly name: string;
  readonly coefficients: TrialityA1ClassCoefficients;
}[] = [
  { name: 'phi1,0', coefficients: [[1n], [1n], [1n], [1n]] },
  { name: "phi1,3'", coefficients: [[1n], [1n], [-1n], [-1n]] },
  { name: 'phi2,2', coefficients: [[1n, 0n, 0n, 1n], [1n], [], []] },
  { name: 'phi2,1', coefficients: [[1n, 0n, 0n, 1n], [1n], [], []] },
  { name: '^3D4[-1]', coefficients: [[], [], [-1n, 0n, 0n, 1n], [-1n]] },
  { name: '^3D4[1]', coefficients: [[], [], [-1n, 0n, 0n, 1n], [-1n]] },
  { name: "phi1,3''", coefficients: [[0n, 0n, 0n, 1n], [], [0n, 0n, 0n, 1n], []] },
  { name: 'phi1,6', coefficients: [[0n, 0n, 0n, 1n], [], [0n, 0n, 0n, -1n], []] },
];

/** An ordered split or unitary A2 ordinary row on the four A1^3 class columns. */
export interface TrialityA1ClassA2Oracle {
  readonly row: readonly [4 | 9, 0 | 1 | 2];
  readonly coefficients: TrialityA1ClassCoefficients;
}

/** All surviving scalar character arguments are one on these class columns. */
export const trialityA1ClassA2: readonly TrialityA1ClassA2Oracle[] = [
  { row: [4, 0], coefficients: [[1n, 0n, 0n, 1n], [1n], [1n, 0n, 0n, 1n], [1n]] },
  { row: [4, 1], coefficients: [[2n, 0n, 0n, 2n], [2n], [], []] },
  { row: [4, 2], coefficients: [[1n, 0n, 0n, 1n], [1n], [-1n, 0n, 0n, -1n], [-1n]] },
  { row: [9, 0], coefficients: [[-1n, 0n, 0n, 1n], [-1n], [-1n, 0n, 0n, 1n], [-1n]] },
  { row: [9, 1], coefficients: [[], [], [-2n, 0n, 0n, 2n], [-2n]] },
  { row: [9, 2], coefficients: [[-1n, 0n, 0n, 1n], [-1n], [1n, 0n, 0n, -1n], [1n]] },
];

/** On [7,0/1], coefficients of 1 and the quadratic character of the norm-one parameter.
 * Axes: dual involution row [2,0..3], identity/regular unipotence, trivial/quadratic phase.
 * These entries agree in both odd-q reference regimes; this row series is absent at even q. */
export const trialityS2NonsplitA1Coefficients: readonly (readonly (readonly (readonly bigint[])[])[])[] =
  [
    [
      [[1n], [1n, 0n, 0n, -1n]],
      [[1n], [1n]],
    ],
    [
      [[-1n], [-1n, 0n, 0n, 1n]],
      [[-1n], [-1n]],
    ],
    [
      [
        [0n, 0n, 0n, 1n],
        [-1n, 0n, 0n, 1n],
      ],
      [[], [-1n]],
    ],
    [
      [
        [0n, 0n, 0n, -1n],
        [1n, 0n, 0n, -1n],
      ],
      [[], [1n]],
    ],
  ];
