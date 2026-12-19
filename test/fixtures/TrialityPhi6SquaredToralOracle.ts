// Independent Deriziotis–Michler ordinary row [13,0], corrected symbolic reference.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// data/Tables/3D4/{3D4.0,3D4.11,3D4.13}.jl. Constant-first exact coefficients.
// Corrected l signs are retained; no runtime helper supplies the expected expressions.

/** Source u0..u6; the even-characteristic u7 repeats the final coefficient. */
export const phi6SquaredToralUnipotent: readonly (readonly bigint[])[] = [
  [1n, 2n, 0n, -4n, -4n, 2n, 6n, 2n, -4n, -4n, 0n, 2n, 1n],
  [1n, 2n, 0n, -4n, -4n, 0n, 3n, 2n],
  [1n, 2n, 0n, -2n, -1n],
  [1n, 2n, 2n, 1n],
  [1n, 2n, -2n, -5n],
  [1n, 2n],
  [1n],
];

/** Ordered source [13,0] monomials: a*k, b*k, a*l, b*l numerators over Phi6(q). */
export const phi6SquaredToralRegularArguments: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], [], [], [1n]],
  [[-1n], [], [], [-1n]],
  [[], [-1n], [1n], []],
  [[], [1n], [-1n], []],
  [[1n], [], [0n, 1n], [-1n, 1n]],
  [[1n], [], [-1n, 1n], [0n, -1n]],
  [[-1n, 1n], [0n, -1n], [], [1n]],
  [[0n, 1n], [-1n, 1n], [], [-1n]],
  [[0n, 1n], [-1n, 1n], [-1n], []],
  [[], [1n], [0n, 1n], [-1n, 1n]],
  [[-1n, 1n], [0n, -1n], [-1n], []],
  [[], [1n], [1n, -1n], [0n, 1n]],
  [[], [-1n], [-1n, 1n], [0n, -1n]],
  [[1n, -1n], [0n, 1n], [1n], []],
  [[], [-1n], [0n, -1n], [1n, -1n]],
  [[0n, -1n], [1n, -1n], [1n], []],
  [[0n, -1n], [1n, -1n], [], [1n]],
  [[1n, -1n], [0n, 1n], [], [-1n]],
  [[-1n], [], [1n, -1n], [0n, 1n]],
  [[-1n], [], [0n, -1n], [1n, -1n]],
  [
    [0n, -1n],
    [1n, -1n],
    [1n, -1n],
    [0n, 1n],
  ],
  [
    [-1n, 1n],
    [0n, -1n],
    [0n, -1n],
    [1n, -1n],
  ],
  [
    [1n, -1n],
    [0n, 1n],
    [0n, 1n],
    [-1n, 1n],
  ],
  [
    [0n, 1n],
    [-1n, 1n],
    [-1n, 1n],
    [0n, -1n],
  ],
];
