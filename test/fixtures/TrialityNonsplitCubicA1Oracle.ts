// Independent Deriziotis–Michler Theorem 4.3 / Table 4.4 entries.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// 3D4.0, 3D4.11 and 3D4.13, ordered rows [10,0] and [10,1].
// Constant-first coefficients, transcribed independently of [5,*] and runtime helpers.

/** Source unipotent columns u0..u6; characteristic two repeats the final value on u7. */
export const nonsplitCubicA1Unipotent: readonly (readonly (readonly bigint[])[])[] = [
  [
    [-1n, 0n, 0n, 1n, -1n, 0n, 0n, 1n, -1n, 0n, 0n, 1n],
    [-1n, 0n, 0n, 1n, -1n, 0n, 0n, 1n],
    [-1n, 0n, 0n, 1n, -1n],
    [-1n, 0n, 0n, 1n],
    [-1n, 0n, 0n, 1n],
    [-1n],
    [-1n],
  ],
  [
    [0n, -1n, 0n, 0n, 1n, -1n, 0n, 0n, 1n, -1n, 0n, 0n, 1n],
    [0n, -1n, 0n, 0n, 1n],
    [0n, -1n, 0n, -1n, 1n],
    [0n, -1n, -1n, -1n],
    [0n, -1n, 1n, -1n],
    [0n, -1n],
    [],
  ],
];

/** Five ordered involution columns: coefficients of 1 and theta(-1). Odd regimes only. */
export const nonsplitCubicA1Involution: readonly (readonly (readonly (readonly bigint[])[])[])[] = [
  [
    [
      [-1n, 0n, 0n, 1n],
      [-1n, 1n, 0n, 1n, -1n],
    ],
    [
      [-1n, 0n, 0n, 1n],
      [-1n, 0n, 0n, 1n],
    ],
    [[-1n], [-1n, 1n]],
    [[-1n], [-1n]],
    [[-1n], [-1n]],
  ],
  [
    [
      [0n, -1n, 0n, 0n, 1n],
      [1n, -1n, 0n, -1n, 1n],
    ],
    [[], [1n, 0n, 0n, -1n]],
    [
      [0n, -1n],
      [1n, -1n],
    ],
    [[], [1n]],
    [[], [1n]],
  ],
];

/** [10,0/1] class columns: coefficients at a^±1, then a^±(q^2-q); row, column, pair. */
export const nonsplitCubicA1OwnClasses: readonly (readonly (readonly (readonly bigint[])[])[])[] = [
  [
    [[-1n, 1n], [-1n]],
    [[-1n], [-1n]],
  ],
  [
    [
      [1n, -1n],
      [0n, -1n],
    ],
    [[1n], []],
  ],
];

/** On [9,0..2], each of the two arguments a and a^-1 has this coefficient. */
export const nonsplitCubicA1UnitaryA2: readonly (readonly (readonly bigint[])[])[] = [
  [[-1n, 1n, -1n], [-1n, 1n], [-1n]],
  [[0n, -1n, 1n, -1n], [0n, -1n], []],
];

/** Regular [15,0]: a, b/a, a^(q^2-q)/b and their inverses.
 * For g of order q^3+1, a=g^A and b=g^((q^2-q+1)B).
 * Every argument has coefficient -1 in row zero, +1 in row one. */
export const nonsplitCubicA1RegularPhasePairs: readonly (readonly [
  readonly bigint[],
  readonly bigint[],
])[] = [
  [[1n], []],
  [[-1n], [1n]],
  [[0n, -1n, 1n], [-1n]],
];
