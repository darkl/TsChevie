// Independent mathematical entries of Deriziotis–Michler, Theorem 4.3 / Table 4.4.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// 3D4.0, 3D4.11 and 3D4.13, ordered rows [4,0..2]. Constant-first coefficients.

/** Ordinary rows of degrees D, q(q+1)D and q^3 D. */
export const trialityA2Partitions = [[3], [2, 1], [1, 1, 1]] as const;

/** Native odd-characteristic labels in the published u0..u6 order. */
export const trialityA2OddLabels = [
  '11111111',
  '221111',
  '3221',
  '3311(11)',
  '3311(2)',
  '53',
  '71',
] as const;

/** In characteristic two u6/u7 have equal values; their matrix ordering is not asserted here. */
export const trialityA2EvenLabels = [
  '11111111',
  '(22)1111',
  '2222',
  '3311(11)',
  '3311(2)',
  '44',
  '62(11)',
  '62(2)',
] as const;

/** The first seven coefficients apply in all three regimes; even characteristic repeats the last. */
export const trialityA2Unipotent: readonly (readonly (readonly bigint[])[])[] = [
  [
    [1n, -1n, 0n, 2n, -1n, -1n, 2n, 0n, -1n, 1n],
    [1n, -1n, 0n, 2n, -1n, 0n, 1n],
    [1n, -1n, 0n, 1n],
    [1n, -1n, -1n, 2n],
    [1n, -1n, 1n],
    [1n, -1n],
    [1n],
  ],
  [
    [0n, 1n, 0n, -1n, 2n, 1n, -2n, 1n, 2n, -1n, 0n, 1n],
    [0n, 1n, 0n, -1n, 2n, 0n, -1n, 1n],
    [0n, 1n, 0n, 0n, 1n],
    [0n, 1n, 1n, -1n],
    [0n, 1n, -1n, 1n],
    [0n, 1n],
    [],
  ],
  [
    [0n, 0n, 0n, 1n, -1n, 0n, 2n, -1n, -1n, 2n, 0n, -1n, 1n],
    [0n, 0n, 0n, 1n, -1n, 0n, 1n, -1n],
    [0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 2n],
    [],
    [],
    [],
  ],
];

/** Values on the five source-marked odd-q involution classes, retaining both rational marks. */
export const trialityA2Involution: readonly (readonly (readonly bigint[])[])[] = [
  [[1n, 0n, 0n, 1n], [1n, 0n, 0n, 1n], [1n], [1n], [1n]],
  [[1n, 1n, 0n, 1n, 1n], [1n, 0n, 0n, 1n], [1n, 1n], [1n], [1n]],
  [[0n, 1n, 0n, 0n, 1n], [], [0n, 1n], [], []],
];

/** Split A2 classes [4,0..2]: coefficients of each of theta(a^±1), theta(a^±(2q+1)). */
export const trialityA2SplitMixed: readonly (readonly (readonly (readonly bigint[])[])[])[] = [
  [
    [[1n, -1n, -1n, 1n], [1n]],
    [[1n, -1n], [1n]],
    [[1n], [1n]],
  ],
  [
    [
      [-1n, 1n, 1n, -1n],
      [0n, 1n, 1n],
    ],
    [
      [-1n, 1n],
      [0n, 1n],
    ],
    [[-1n], []],
  ],
  [
    [
      [1n, -1n, -1n, 1n],
      [0n, 0n, 0n, 1n],
    ],
    [[1n, -1n], []],
    [[1n], []],
  ],
];

/** Regular Phi3-squared class [12,0]: the eight independent phase pairs, before k multiplication. */
export const trialityA2RegularPhases = [
  [[1n], []],
  [[-1n], []],
  [[], [1n]],
  [[], [-1n]],
  [
    [-1n, -1n],
    [0n, 1n],
  ],
  [
    [0n, -1n],
    [-1n, -1n],
  ],
  [
    [1n, 1n],
    [0n, -1n],
  ],
  [
    [0n, 1n],
    [1n, 1n],
  ],
] as const;
