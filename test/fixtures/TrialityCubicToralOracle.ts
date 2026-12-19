// Independent Deriziotis–Michler Theorem 4.3 / Table 4.4 entries, ordinary row [8,0].
// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322:
// data/Tables/3D4/{3D4.0,3D4.11,3D4.13}.jl. Constant-first exact coefficients.
// Runtime lattice, transport and Green helpers do not generate these expectations.

/** Source unipotent columns u0..u6; characteristic two repeats the last coefficient at u7. */
export const cubicToralUnipotent: readonly (readonly bigint[])[] = [
  [-1n, 1n, 0n, -1n, 0n, 1n, 0n, -1n, 0n, 1n, 0n, -1n, 1n],
  [-1n, 1n, 0n, -1n, 0n, 0n, 0n, -1n],
  [-1n, 1n],
  [-1n, 1n, 1n],
  [-1n, 1n, -1n],
  [-1n, 1n],
  [-1n],
];

/** Ordered c2,0..c2,4 coefficients, each multiplying theta(-1), in both odd regimes. */
export const cubicToralInvolution: readonly (readonly bigint[])[] = [
  [-1n, 1n, 0n, -1n, 1n],
  [-1n, 0n, 0n, -1n],
  [-1n, 1n],
  [-1n],
  [-1n],
];

/** Columns [4,0..2]; the two separately retained arguments are a and a^-1, ord(a)|Phi3(q). */
export const cubicToralSplitA2: readonly (readonly bigint[])[] = [[-1n, 0n, 0n, 1n], [-1n], [-1n]];

/** Columns [5,0..1]; a and a^-1, with ord(a)|(q^3-1). */
export const cubicToralCubicA1: readonly (readonly bigint[])[] = [[-1n, 1n], [-1n]];

/** Columns [7,0..1]; a and a^-1, with ord(a)|(q+1). */
export const cubicToralNonsplitA1: readonly (readonly bigint[])[] = [[-1n, 0n, 0n, -1n], [-1n]];

/** Ordered source [8,0] exponents, modulo (q^3-1)(q+1); every coefficient is -1. */
export const cubicToralRegularPowers: readonly (readonly bigint[])[] = [
  [1n],
  [-1n],
  [0n, 0n, 0n, 1n],
  [0n, 0n, 0n, -1n],
];
