// Independent Deriziotis–Michler Theorem 4.3 / Table 4.4, ordinary row [15,0].
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322:
// data/Tables/3D4/{3D4.0,3D4.11,3D4.13}.jl; constant-first exact coefficients.
// Generator g has order M=q^3+1, h=g^(q^2-q+1) has order L=q+1.
// The ordered pairing is theta(g,1)=e(k/M), theta(1,h)=e(l/L).
// These are source expressions, not values calculated by the runtime matcher.

/** Ordered u0..u6; characteristic two has the same final value on u6 and u7. */
export const nonsplitToralUnipotent: readonly (readonly bigint[])[] = [
  [1n, -1n, 0n, -1n, 2n, -1n, 0n, -1n, 2n, -1n, 0n, -1n, 1n],
  [1n, -1n, 0n, -1n, 2n, 0n, 0n, -1n],
  [1n, -1n, 0n, -2n, 2n],
  [1n, -1n, -1n, -2n],
  [1n, -1n, 1n, -2n],
  [1n, -1n],
  [1n],
];

/** Each coefficient multiplies theta(-1,-1), theta(-1,1) and theta(1,-1) on c2,0..4. */
export const nonsplitToralInvolution: readonly (readonly bigint[])[] = [
  [1n, -1n, 0n, -1n, 1n],
  [1n, 0n, 0n, -1n],
  [1n, -1n],
  [1n],
  [1n],
];

/** Unitary A2 c9,0..2: coefficient on each of (z,1),(z^-1,1). */
export const nonsplitToralA2: readonly (readonly bigint[])[] = [
  [1n, -2n, 2n, -1n],
  [1n, -2n],
  [1n],
];

/** Ordered regular monomials: a,b powers in the first, then second theta argument. */
export const nonsplitToralRegularArguments: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], [], [], [1n]],
  [[-1n], [], [], [-1n]],
  [[1n], [], [1n, -1n, 1n], [-1n]],
  [[-1n], [], [-1n, 1n, -1n], [1n]],
  [[-1n], [1n], [], [1n]],
  [[-1n], [1n], [-1n, 1n, -1n], [2n]],
  [[0n, -1n, 1n], [-1n], [1n, -1n, 1n], [-1n]],
  [[0n, -1n, 1n], [-1n], [1n, -1n, 1n], [-2n]],
  [[0n, 1n, -1n], [1n], [-1n, 1n, -1n], [2n]],
  [[0n, 1n, -1n], [1n], [-1n, 1n, -1n], [1n]],
  [[1n], [-1n], [1n, -1n, 1n], [-2n]],
  [[1n], [-1n], [], [-1n]],
];

/** Source c7: powers of z in each theta coordinate, ord(z)|(q+1). */
export const nonsplitToralA1Arguments: readonly (readonly (readonly bigint[])[])[] = [
  [[], [1n]],
  [[], [-1n]],
  [[1n], [1n]],
  [[1n], [2n]],
  [[-1n], [-1n]],
  [[-1n], [-2n]],
];

/** Source c10: norm transport z^(q^2-q+1) in the second slot. */
export const nonsplitToralCubicArguments: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], []],
  [[-1n], []],
  [[1n], [1n, -1n, 1n]],
  [[-1n], [-1n, 1n, -1n]],
  [
    [0n, -1n, 1n],
    [1n, -1n, 1n],
  ],
  [
    [0n, 1n, -1n],
    [-1n, 1n, -1n],
  ],
];
