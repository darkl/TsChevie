// Independent mathematical entries of Deriziotis–Michler, Theorem 4.3 / Table 4.4.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// ordered rows [9,0..2] in 3D4.0, 3D4.11 and 3D4.13. Constant-first coefficients.

/** Native ambient unipotent columns u0..u6; the even-q u7 repeats u6. */
export const trialityUnitaryA2Unipotent: readonly (readonly (readonly bigint[])[])[] = [
  [
    [-1n, -1n, 0n, 2n, 1n, -1n, -2n, 0n, 1n, 1n],
    [-1n, -1n, 0n, 2n, 1n, 0n, -1n],
    [-1n, -1n, 0n, 1n],
    [-1n, -1n, -1n],
    [-1n, -1n, 1n, 2n],
    [-1n, -1n],
    [-1n],
  ],
  [
    [0n, 1n, 0n, -1n, -2n, 1n, 2n, 1n, -2n, -1n, 0n, 1n],
    [0n, 1n, 0n, -1n, -2n, 0n, 1n, 1n],
    [0n, 1n, 0n, 0n, -1n],
    [0n, 1n, 1n, 1n],
    [0n, 1n, -1n, -1n],
    [0n, 1n],
    [],
  ],
  [
    [0n, 0n, 0n, -1n, -1n, 0n, 2n, 1n, -1n, -2n, 0n, 1n, 1n],
    [0n, 0n, 0n, -1n, -1n, 0n, 1n, 1n],
    [0n, 0n, 0n, -1n],
    [],
    [0n, 0n, 0n, -2n],
    [],
    [],
  ],
];

/** The five independently marked odd-q involution columns. */
export const trialityUnitaryA2Involution: readonly (readonly (readonly bigint[])[])[] = [
  [[-1n, 0n, 0n, 1n], [-1n, 0n, 0n, 1n], [-1n], [-1n], [-1n]],
  [[-1n, 1n, 0n, 1n, -1n], [-1n, 0n, 0n, 1n], [-1n, 1n], [-1n], [-1n]],
  [[0n, -1n, 0n, 0n, 1n], [], [0n, -1n], [], []],
];

/** Unitary A2 classes [9,0..2]: each coefficient applies to both inverse arguments.
 * The argument pairs are a^±1 and a^±(2q-1), respectively. */
export const trialityUnitaryA2Mixed: readonly (readonly (readonly (readonly bigint[])[])[])[] = [
  [
    [[-1n, -1n, 1n, 1n], [-1n]],
    [[-1n, -1n], [-1n]],
    [[-1n], [-1n]],
  ],
  [
    [
      [1n, 1n, -1n, -1n],
      [0n, 1n, -1n],
    ],
    [
      [1n, 1n],
      [0n, 1n],
    ],
    [[1n], []],
  ],
  [
    [
      [1n, 1n, -1n, -1n],
      [0n, 0n, 0n, -1n],
    ],
    [[1n, 1n], []],
    [[1n], []],
  ],
];

/** Regular [13,0] phase pairs; class variables remain independent of k. */
export const trialityUnitaryA2RegularPhases = [
  [[1n], []],
  [[-1n], []],
  [[], [1n]],
  [[], [-1n]],
  [
    [-1n, 1n],
    [0n, -1n],
  ],
  [
    [0n, 1n],
    [-1n, 1n],
  ],
  [
    [1n, -1n],
    [0n, 1n],
  ],
  [
    [0n, -1n],
    [1n, -1n],
  ],
] as const;
