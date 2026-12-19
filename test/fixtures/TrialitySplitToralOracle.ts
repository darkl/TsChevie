// Independent Deriziotis–Michler Theorem 4.3 / Table 4.4, ordinary row [6,0].
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322:
// data/Tables/3D4/{3D4.0,3D4.11,3D4.13}.jl; constant-first exact coefficients.
// Expected expressions are transcribed from the source, not the runtime torus or Green code.

/** Ordered u0..u6; characteristic two has the same final value on both u6 and u7. */
export const splitToralUnipotent: readonly (readonly bigint[])[] = [
  [1n, 1n, 0n, 1n, 2n, 1n, 0n, 1n, 2n, 1n, 0n, 1n, 1n],
  [1n, 1n, 0n, 1n, 2n, 0n, 0n, 1n],
  [1n, 1n, 0n, 2n, 2n],
  [1n, 1n, 1n, 2n],
  [1n, 1n, -1n, 2n],
  [1n, 1n],
  [1n],
];

/** Coefficient at each of (-1,-1), (-1,1), (1,-1), on the ordered odd-q c2,0..4 columns. */
export const splitToralInvolution: readonly (readonly bigint[])[] = [
  [1n, 1n, 0n, 1n, 1n],
  [1n, 0n, 0n, 1n],
  [1n, 1n],
  [1n],
  [1n],
];

/** Source [4,0..2], with arguments (z,1) and (z^-1,1), ord(z)|Phi3(q). */
export const splitToralA2: readonly (readonly bigint[])[] = [[1n, 2n, 2n, 1n], [1n, 2n], [1n]];

/** Source [3,*]: powers of z in the two coordinates; ord(z)|(q-1). */
export const splitToralA1Arguments: readonly (readonly bigint[])[] = [
  [0n, 1n],
  [0n, -1n],
  [1n, 1n],
  [1n, 2n],
  [-1n, -1n],
  [-1n, -2n],
];

/** Source [5,*]: (a,1), (a,N(a)), (a^(q+q²),N(a)), and their inverses. */
export const splitToralCubicArguments: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], []],
  [[-1n], []],
  [[1n], [1n, 1n, 1n]],
  [[-1n], [-1n, -1n, -1n]],
  [
    [0n, 1n, 1n],
    [1n, 1n, 1n],
  ],
  [
    [0n, -1n, -1n],
    [-1n, -1n, -1n],
  ],
];

/** Ordered [6,0] monomials: a-exponent and b-exponent in the first, then second argument.
 * The source uses a=g^A, b=(g^Phi3)^B, theta(g,1)=e(k/M), theta(1,g^Phi3)=e(l/(q-1)). */
export const splitToralRegularArguments: readonly (readonly (readonly bigint[])[])[] = [
  [[1n], [], [], [1n]],
  [[-1n], [], [], [-1n]],
  [[1n], [], [1n, 1n, 1n], [-1n]],
  [[-1n], [], [-1n, -1n, -1n], [1n]],
  [[-1n], [1n], [], [1n]],
  [[-1n], [1n], [-1n, -1n, -1n], [2n]],
  [[0n, 1n, 1n], [-1n], [1n, 1n, 1n], [-1n]],
  [[0n, 1n, 1n], [-1n], [1n, 1n, 1n], [-2n]],
  [[0n, -1n, -1n], [1n], [-1n, -1n, -1n], [2n]],
  [[0n, -1n, -1n], [1n], [-1n, -1n, -1n], [1n]],
  [[1n], [-1n], [1n, 1n, 1n], [-2n]],
  [[1n], [-1n], [], [-1n]],
];
