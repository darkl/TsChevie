// Independent entries of Deriziotis–Michler, Theorem 4.3 / Table 4.4.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// 3D4.0, 3D4.11 and 3D4.13: ordered ordinary rows [5,0] and [5,1].
// Constant-first coefficients; no runtime torus, Green or series helper generates them.

/** The first seven source unipotent columns; characteristic two repeats the last value. */
export const cubicA1Unipotent: readonly (readonly (readonly bigint[])[])[] = [
  [
    [1n, 0n, 0n, 1n, 1n, 0n, 0n, 1n, 1n, 0n, 0n, 1n],
    [1n, 0n, 0n, 1n, 1n, 0n, 0n, 1n],
    [1n, 0n, 0n, 1n, 1n],
    [1n, 0n, 0n, 1n],
    [1n, 0n, 0n, 1n],
    [1n],
    [1n],
  ],
  [
    [0n, 1n, 0n, 0n, 1n, 1n, 0n, 0n, 1n, 1n, 0n, 0n, 1n],
    [0n, 1n, 0n, 0n, 1n],
    [0n, 1n, 0n, 1n, 1n],
    [0n, 1n, 1n, 1n],
    [0n, 1n, -1n, 1n],
    [0n, 1n],
    [],
  ],
];

/** Five source involution columns: coefficients of 1 and theta(-1), respectively. */
export const cubicA1Involution: readonly (readonly (readonly (readonly bigint[])[])[])[] = [
  [
    [
      [1n, 0n, 0n, 1n],
      [1n, 1n, 0n, 1n, 1n],
    ],
    [
      [1n, 0n, 0n, 1n],
      [1n, 0n, 0n, 1n],
    ],
    [[1n], [1n, 1n]],
    [[1n], [1n]],
    [[1n], [1n]],
  ],
  [
    [
      [0n, 1n, 0n, 0n, 1n],
      [1n, 1n, 0n, 1n, 1n],
    ],
    [[], [1n, 0n, 0n, 1n]],
    [
      [0n, 1n],
      [1n, 1n],
    ],
    [[], [1n]],
    [[], [1n]],
  ],
];

/** On [5,0/1], coefficients at a^±1, then a^±(q^2+q); row, column, phase pair. */
export const cubicA1OwnClasses: readonly (readonly (readonly (readonly bigint[])[])[])[] = [
  [
    [[1n, 1n], [1n]],
    [[1n], [1n]],
  ],
  [
    [
      [1n, 1n],
      [0n, 1n],
    ],
    [[1n], []],
  ],
];

/** On [4,0..2], each of the two arguments a and a^-1 has this coefficient. */
export const cubicA1SplitA2: readonly (readonly (readonly bigint[])[])[] = [
  [[1n, 1n, 1n], [1n, 1n], [1n]],
  [[0n, 1n, 1n, 1n], [0n, 1n], []],
];

/** Regular [6,0]: three arguments and their inverses, all with coefficient one.
 * Arguments are a, b/a, a^(q^2+q)/b; b is in F_q. With g of order q^3-1,
 * a=g^A and b=g^((q^2+q+1)B), these are exactly the source A,B phases. */
export const cubicA1RegularPhasePairs: readonly (readonly [
  readonly bigint[],
  readonly bigint[],
])[] = [
  [[1n], []],
  [[-1n], [1n]],
  [[0n, 1n, 1n], [-1n]],
];
