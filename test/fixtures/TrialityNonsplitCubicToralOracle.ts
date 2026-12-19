// Independent Deriziotis–Michler Theorem 4.3 / Table 4.4 entries, ordinary row [11,0].
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// data/Tables/3D4/{3D4.0,3D4.11,3D4.13}.jl. Constant-first exact coefficients.
// These expectations are stored directly; neither an Ennola substitution nor runtime helpers generate them.

/** Source unipotent columns u0..u6; characteristic two repeats the last coefficient at u7. */
export const nonsplitCubicToralUnipotent: readonly (readonly bigint[])[] = [
  [-1n, -1n, 0n, 1n, 0n, -1n, 0n, 1n, 0n, -1n, 0n, 1n, 1n],
  [-1n, -1n, 0n, 1n, 0n, 0n, 0n, 1n],
  [-1n, -1n],
  [-1n, -1n, -1n],
  [-1n, -1n, 1n],
  [-1n, -1n],
  [-1n],
];

/** Ordered c2,0..c2,4 coefficients of theta(-1) in both odd regimes. */
export const nonsplitCubicToralInvolution: readonly (readonly bigint[])[] = [
  [-1n, -1n, 0n, 1n, 1n],
  [-1n, 0n, 0n, 1n],
  [-1n, -1n],
  [-1n],
  [-1n],
];

/** Columns [3,0..1]; arguments a and a^-1, ord(a)|(q-1). */
export const nonsplitCubicToralSplitA1: readonly (readonly bigint[])[] = [[-1n, 0n, 0n, 1n], [-1n]];

/** Columns [9,0..2]; arguments a and a^-1, ord(a)|Phi6(q). */
export const nonsplitCubicToralUnitaryA2: readonly (readonly bigint[])[] = [
  [-1n, 0n, 0n, -1n],
  [-1n],
  [-1n],
];

/** Columns [10,0..1]; arguments a and a^-1, ord(a)|(q^3+1). */
export const nonsplitCubicToralCubicA1: readonly (readonly bigint[])[] = [[-1n, -1n], [-1n]];

/** Source [11,0] powers modulo (q^3+1)(q-1), each with coefficient -1. */
export const nonsplitCubicToralRegularPowers: readonly (readonly bigint[])[] = [
  [1n],
  [-1n],
  [0n, 0n, 0n, 1n],
  [0n, 0n, 0n, -1n],
];
