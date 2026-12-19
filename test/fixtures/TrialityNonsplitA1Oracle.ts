// Independent mathematical entries of Deriziotis–Michler Theorem 4.3 / Table 4.4.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322:
// rows [7,0..1] in 3D4.0, 3D4.11 and 3D4.13. Constant-first coefficients.

/** Published u0..u6; the even-q u7 repeats u6. */
export const nonsplitA1Unipotent: readonly (readonly (readonly bigint[])[])[] = [
  [
    [-1n, 1n, 0n, 0n, -1n, 1n, 0n, 0n, -1n, 1n],
    [-1n, 1n, 0n, 0n, -1n],
    [-1n, 1n, 0n, 1n, -1n],
    [-1n, 1n, 1n, 1n],
    [-1n, 1n, -1n, 1n],
    [-1n, 1n],
    [-1n],
  ],
  [
    [0n, 0n, 0n, -1n, 1n, 0n, 0n, -1n, 1n, 0n, 0n, -1n, 1n],
    [0n, 0n, 0n, -1n, 1n, 0n, 0n, -1n],
    [0n, 0n, 0n, -1n, 1n],
    [0n, 0n, 0n, -1n],
    [0n, 0n, 0n, -1n],
    [],
    [],
  ],
];

/** On c2,0..4, coefficients of theta(1), theta(-1), in that order. */
export const nonsplitA1Involution: readonly (readonly (readonly (readonly bigint[])[])[])[] = [
  [
    [
      [-1n, 1n],
      [-1n, 1n, 0n, 1n, -1n],
    ],
    [[-1n], [-1n, 0n, 0n, 1n]],
    [
      [-1n, 1n],
      [-1n, 1n],
    ],
    [[-1n], [-1n]],
    [[-1n], [-1n]],
  ],
  [
    [
      [0n, 0n, 0n, -1n, 1n],
      [1n, -1n, 0n, -1n, 1n],
    ],
    [
      [0n, 0n, 0n, -1n],
      [1n, 0n, 0n, -1n],
    ],
    [[], [1n, -1n]],
    [[], [1n]],
    [[], [1n]],
  ],
];

/** On [7,0], powers (a^2,a^-2,a,a^-1), with N(a)=1. */
export const nonsplitA1Semisimple: readonly (readonly (readonly bigint[])[])[] = [
  [[-1n], [-1n], [-1n, 0n, 0n, 1n], [-1n, 0n, 0n, 1n]],
  [
    [0n, 0n, 0n, -1n],
    [0n, 0n, 0n, -1n],
    [1n, 0n, 0n, -1n],
    [1n, 0n, 0n, -1n],
  ],
];
/** Same powers on [7,1], with regular unipotence in SL2(q^3). */
export const nonsplitA1Mixed: readonly (readonly (readonly bigint[])[])[] = [
  [[-1n], [-1n], [-1n], [-1n]],
  [[], [], [1n], [1n]],
];
/** Split A2 classes [4,0..2], common to both ordinary rows. */
export const nonsplitA1SplitA2: readonly (readonly bigint[])[] = [[-1n, 0n, 0n, 1n], [-1n], [-1n]];
/** Unitary A2 classes [9,0..2]; negate for the Steinberg row. */
export const nonsplitA1UnitaryA2: readonly (readonly bigint[])[] = [
  [-1n, 2n, -2n, 1n],
  [-1n, 2n],
  [-1n],
];

/** Six h15 arguments in the original X chart: b, -b, a-b, -a+b, a-2b, -a+2b.
 * The a exponents multiply x^(q^2-q+1), for x of order dividing q^3+1. */
export const nonsplitA1RegularPhases = [
  [[], [1n]],
  [[], [-1n]],
  [[1n, -1n, 1n], [-1n]],
  [[-1n, 1n, -1n], [1n]],
  [[1n, -1n, 1n], [-2n]],
  [[-1n, 1n, -1n], [2n]],
] as const;
