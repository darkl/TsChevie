// Preferred opposition signs in MIT Chevie.jl weyl2a.jl and weyl2e6.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.

/** The source sign, independent of any chosen square root of the full twist. */
export type PreferredSign = 1 | -1;

/** Exact parity of b(lambda)=sum_i i*lambda_i, with zero-based i.
 * Bigint accumulation preserves the existing arbitrary-partition convention. */
export function partitionPreferredSign(partition: readonly number[]): PreferredSign {
  const b = partition.reduce((sum, part, i) => sum + BigInt(part) * BigInt(i), 0n);
  if (b % 2n === 0n) {
    return 1;
  }
  return -1;
}
let e6Signs: Promise<readonly PreferredSign[]> | undefined;
/** E6's a-signs, in native row order. Schur valuations have the same parity
 * as their negative a-values. Keep the exceptional literals behind a request. */
export function e6PreferredSigns(): Promise<readonly PreferredSign[]> {
  return (e6Signs ??= import('../../characters/e6/E6SchurData.js').then(({ e6SchurModels }) =>
    Object.freeze(e6SchurModels.map<PreferredSign>((m) => (m.valuation % 2 === 0 ? 1 : -1))),
  ));
}
