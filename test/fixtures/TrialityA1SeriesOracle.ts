// Independent mathematical entries of Deriziotis–Michler, Theorem 4.3 / Table 4.4.
// GenericCharacterTables.jl revision 7b4e6e01d00786141c33dd44b4b195c7f937d322:
// rows [3,0] and [3,1] in 3D4.0, 3D4.11 and 3D4.13. No runtime helpers are used.

/** Coefficients of theta(1), theta(-1) on the five odd-q [2,*] columns. */
export const trialityA1InvolutionCoefficients: readonly (readonly (readonly (readonly bigint[])[])[])[] =
  [
    [
      [
        [1n, 1n],
        [1n, 1n, 0n, 1n, 1n],
      ],
      [[1n], [1n, 0n, 0n, 1n]],
      [
        [1n, 1n],
        [1n, 1n],
      ],
      [[1n], [1n]],
      [[1n], [1n]],
    ],
    [
      [
        [0n, 0n, 0n, 1n, 1n],
        [1n, 1n, 0n, 1n, 1n],
      ],
      [
        [0n, 0n, 0n, 1n],
        [1n, 0n, 0n, 1n],
      ],
      [[], [1n, 1n]],
      [[], [1n]],
      [[], [1n]],
    ],
  ];

/** Degree of [3,0]; [3,1] has its q^3 multiple. Constant-first exact coefficients. */
export const trialityA1Degree: readonly bigint[] = [1n, 1n, 0n, 0n, 1n, 1n, 0n, 0n, 1n, 1n];

/** On [3,0], arguments (a^2,a^-2,a,a^-1); the second axis selects the ordinary row. */
export const trialityA1SemisimpleCoefficients: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], [1n], [1n, 0n, 0n, 1n], [1n, 0n, 0n, 1n]],
  [
    [0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 1n],
    [1n, 0n, 0n, 1n],
    [1n, 0n, 0n, 1n],
  ],
];

/** On mixed [3,1], in the same argument order; two arguments disappear in the Steinberg row. */
export const trialityA1MixedCoefficients: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], [1n], [1n], [1n]],
  [[], [], [1n], [1n]],
];

/** A2 columns [4,0..2] and [9,0..2]. All surviving theta arguments are 1. */
export const trialityA1SplitA2: readonly (readonly bigint[])[] = [[1n, 2n, 2n, 1n], [1n, 2n], [1n]];
export const trialityA1UnitaryA2: readonly (readonly bigint[])[] = [[1n, 0n, 0n, 1n], [1n], [1n]];
