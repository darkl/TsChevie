// Independent mathematical entries of Deriziotis–Michler, Theorem 4.3 / Table 4.4.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// 3D4.11 and 3D4.13, rows [2,0..3]; involution, split A1 and split/unitary A2 classes.
// Constant-first polynomial coefficients; no runtime Green or series helpers.

/** Ordered by degrees D*(1,q,q^3,q^4), with D=q^8+q^4+1. */
export const trialityS2InvolutionCoefficients: readonly (readonly (readonly (readonly bigint[])[])[])[] =
  [
    [
      [[1n, 1n, 0n, 1n], [1n, 0n, 0n, 1n], [1n, 1n], [1n], [1n]],
      [[1n, 1n, 0n, 0n, 1n], [1n], [1n, 1n], [1n], [1n]],
      [[1n, 0n, 0n, 1n, 1n], [1n, 0n, 0n, 1n], [1n], [1n], [1n]],
      [[0n, 1n, 0n, 1n, 1n], [0n, 0n, 0n, 1n], [0n, 1n], [], []],
    ],
    [
      [[1n, -1n, 0n, -1n], [1n, 0n, 0n, -1n], [1n, -1n], [1n], [1n]],
      [[-1n, 1n, 0n, 0n, -1n], [-1n], [-1n, 1n], [-1n], [-1n]],
      [[-1n, 0n, 0n, 1n, -1n], [-1n, 0n, 0n, 1n], [-1n], [-1n], [-1n]],
      [[0n, -1n, 0n, -1n, 1n], [0n, 0n, 0n, -1n], [0n, -1n], [], []],
    ],
  ];

/** Independent CTblLib 3D4(3) block: degree pins distinguish the two Steinberg factors.
 * ctotwis1.tbl SHA256 c98913edec288dfcc671ea20a1beb48099ed63595fd1cc5e871b447db96fc8c2.
 * Columns 2,9,10,11,12 are c2,0..c2,4; the existing representative/square-map anchor fixes the last pair. */
export const trialityS2Q3 = [
  { degree: 6643n, values: [-29n, -26n, -2n, 1n, 1n] },
  { degree: 19929n, values: [-79n, -1n, 2n, -1n, -1n] },
  { degree: 179361n, values: [-55n, 26n, -1n, -1n, -1n] },
  { degree: 538083n, values: [51n, -27n, -3n, 0n, 0n] },
] as const;

/** On split-center A1 class [3,j], coefficients of 1 and the quadratic character of a.
 * Axes: ordinary row, semisimple/regular-mixed class, trivial/quadratic phase. */
export const trialityS2SplitA1Coefficients: readonly (readonly (readonly (readonly bigint[])[])[])[] =
  [
    [
      [[1n], [1n, 0n, 0n, 1n]],
      [[1n], [1n]],
    ],
    [
      [[1n], [1n, 0n, 0n, 1n]],
      [[1n], [1n]],
    ],
    [
      [
        [0n, 0n, 0n, 1n],
        [1n, 0n, 0n, 1n],
      ],
      [[], [1n]],
    ],
    [
      [
        [0n, 0n, 0n, 1n],
        [1n, 0n, 0n, 1n],
      ],
      [[], [1n]],
    ],
  ];

/** Split A2 columns [4,0..2], in the native partition order 111,21,3. */
export const trialityS2SplitA2: readonly (readonly (readonly bigint[])[])[] = [
  [[1n, 1n, 1n], [1n, 1n], [1n]],
  [[0n, 1n, 1n, 1n], [0n, 1n], []],
  [[1n, 1n, 1n], [1n, 1n], [1n]],
  [[0n, 1n, 1n, 1n], [0n, 1n], []],
];

/** Unitary A2 columns [9,0..2]. These also distinguish the two Steinberg return fields. */
export const trialityS2UnitaryA2: readonly (readonly (readonly bigint[])[])[] = [
  [[1n, -1n, 1n], [1n, -1n], [1n]],
  [[0n, 1n, -1n, 1n], [0n, 1n], []],
  [[-1n, 1n, -1n], [-1n, 1n], [-1n]],
  [[0n, -1n, 1n, -1n], [0n, -1n], []],
];
