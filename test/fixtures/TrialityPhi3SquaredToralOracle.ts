// Independent Deriziotis–Michler ordinary row [12,0], using the corrected symbolic reference.
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// data/Tables/3D4/{3D4.0,3D4.11,3D4.13}.jl. Constant-first exact coefficients.
// The reference corrects signs of l in older CHEVIE copies. No runtime helper supplies these values.

/** Source u0..u6; the even-characteristic u7 repeats the final coefficient. */
export const phi3SquaredToralUnipotent: readonly (readonly bigint[])[] = [
  [1n, -2n, 0n, 4n, -4n, -2n, 6n, -2n, -4n, 4n, 0n, -2n, 1n],
  [1n, -2n, 0n, 4n, -4n, 0n, 3n, -2n],
  [1n, -2n, 0n, 2n, -1n],
  [1n, -2n, -2n, 5n],
  [1n, -2n, 2n, -1n],
  [1n, -2n],
  [1n],
];

/** Ordered source [12,0] exponents: a*k, b*k, a*l, b*l numerators over Phi3(q).
 * Both source periods are Phi3(q), with k and l independent and unevaluated. */
export const phi3SquaredToralRegularArguments: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], [], [], [1n]],
  [[-1n], [], [], [-1n]],
  [[], [-1n], [1n], []],
  [[], [1n], [-1n], []],
  [[1n], [], [0n, -1n], [-1n, -1n]],
  [[1n], [], [-1n, -1n], [0n, 1n]],
  [[-1n, -1n], [0n, 1n], [], [1n]],
  [[0n, -1n], [-1n, -1n], [], [-1n]],
  [[0n, -1n], [-1n, -1n], [-1n], []],
  [[], [1n], [0n, -1n], [-1n, -1n]],
  [[-1n, -1n], [0n, 1n], [-1n], []],
  [[], [1n], [1n, 1n], [0n, -1n]],
  [[], [-1n], [-1n, -1n], [0n, 1n]],
  [[1n, 1n], [0n, -1n], [1n], []],
  [[], [-1n], [0n, 1n], [1n, 1n]],
  [[0n, 1n], [1n, 1n], [1n], []],
  [[0n, 1n], [1n, 1n], [], [1n]],
  [[1n, 1n], [0n, -1n], [], [-1n]],
  [[-1n], [], [1n, 1n], [0n, -1n]],
  [[-1n], [], [0n, 1n], [1n, 1n]],
  [
    [0n, 1n],
    [1n, 1n],
    [1n, 1n],
    [0n, -1n],
  ],
  [
    [-1n, -1n],
    [0n, 1n],
    [0n, 1n],
    [1n, 1n],
  ],
  [
    [1n, 1n],
    [0n, -1n],
    [0n, -1n],
    [-1n, -1n],
  ],
  [
    [0n, -1n],
    [-1n, -1n],
    [-1n, -1n],
    [0n, 1n],
  ],
];
