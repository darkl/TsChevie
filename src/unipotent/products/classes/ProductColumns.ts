// Tensor products and Springer normalizations follow Chevie.jl src/Ucl.jl (MIT).
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { UnipotentClass } from '../../UnipotentFamily.js';
import type { UnipotentClasses } from '../../green/UnipotentClasses.js';
import { componentBasisSize } from './ProductGeometry.js';
import { productIndex, productIndices } from '../ProductCombinatorics.js';

/** Factor-local [geometric class, component representative] pairs in rational column order. */
export type Pairs = readonly (readonly [number, number])[];

/** One Cartesian factor-column tuple and its grouped geometric/component product indices. */
export interface ProductColumn {
  readonly factors: readonly number[];
  readonly pair: readonly [number, number];
}

function componentCount(c: UnipotentClass, pairs: Pairs, support: number): number {
  return (
    componentBasisSize(c) ??
    1 + Math.max(-1, ...pairs.filter((p) => p[0] === support).map((p) => p[1]))
  );
}

/**
 * Group by geometric support before the component tuple. Both class metadata
 * and value matrices consume this same traversal; a plain Kronecker matrix
 * interleaves columns when an earlier factor has a split component group.
 */
export function productColumns(
  factors: readonly UnipotentClasses[],
  pairs: readonly Pairs[],
): readonly ProductColumn[] {
  const lengths = factors.map((f) => f.classes.length);
  const columns = productIndices(pairs.map((p) => p.length)).map((tuple) => {
    const selected = tuple.map((v, i) => pairs[i][v]);
    const support = selected.map((p) => p[0]);
    const component = selected.map((p) => p[1]);
    const sizes = support.map((c, i) => componentCount(factors[i].classes[c], pairs[i], c));

    return Object.freeze({
      factors: tuple,
      pair: Object.freeze([
        productIndex(support, lengths),
        productIndex(component, sizes),
      ] as const),
    });
  });
  columns.sort((a, b) => a.pair[0] - b.pair[0] || a.pair[1] - b.pair[1]);

  return Object.freeze(columns);
}

/** Count descended columns in one pass, keeping zeros for nonstable geometric supports. */
export function rationalSupportCounts(size: number, pairs: Pairs): readonly number[] {
  const counts = Array<number>(size).fill(0);
  for (const [support] of pairs) {
    counts[support]++;
  }
  return Object.freeze(counts);
}
