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

/** Rows [3,0] and [3,1] on u0..u6, with the extra u7 in characteristic two. */
export const trialityA1Unipotent: readonly (readonly (readonly bigint[])[])[] = [
  [
    trialityA1Degree,
    [1n, 1n, 0n, 0n, 1n],
    [1n, 1n, 0n, 1n, 1n],
    [1n, 1n, 1n, 1n],
    [1n, 1n, -1n, 1n],
    [1n, 1n],
    [1n],
    [1n],
  ],
  [
    [0n, 0n, 0n, 1n, 1n, 0n, 0n, 1n, 1n, 0n, 0n, 1n, 1n],
    [0n, 0n, 0n, 1n, 1n, 0n, 0n, 1n],
    [0n, 0n, 0n, 1n, 1n],
    [0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 1n],
    [],
    [],
    [],
  ],
];

/** Regular [6,0] has phases ±b, ±(a-b), ±(a-2b), all over q-1 in both rows. */
export const trialityA1SplitPhases = [
  [0, 1],
  [1, -1],
  [1, -2],
] as const;

/** Regular [11,0] has phases ±a over q-1. The two ordered rows have opposite signs. */
export const trialityA1CyclicSigns = [1, -1] as const;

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
