// Standard classical Levi conventions follow MIT Chevie.jl Lusztig.jl and Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, type Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { standardLeviDatum } from './LeviInput.js';

/** A B/C chain cut into its initial classical segment and the remaining GL blocks. */
export interface ClassicalStandardLevi {
  readonly levi: RootDatum;
  readonly chain: readonly number[];
  readonly classicalRank: number;
  readonly classicalRoots: readonly number[];
  readonly blockSizes: readonly number[];
  readonly blockRoots: Matrix;
}

/**
 * Cut the canonical B/C chain at omitted roots. Its multiple-edge tip anchors
 * the classical segment; each remaining run supplies a GL block, including
 * singleton torus factors. Canonical component indices transport reordered
 * paired roots, including the B2/C2 frame. The actual Levi keeps the ambient
 * character and cocharacter lattices, rather than a product of model lattices.
 */
export function classicalStandardLevi(
  group: RootDatum,
  indices: readonly number[],
): ClassicalStandardLevi {
  const chain = group.components[0].indices;
  const selected = new Set(indices);
  let classicalRank = 0;

  while (classicalRank < chain.length && selected.has(chain[classicalRank])) {
    classicalRank++;
  }

  const sizes: number[] = [];
  const roots: number[][] = [];

  if (classicalRank < chain.length) {
    let size = 1;
    let block: number[] = [];

    for (const root of chain.slice(classicalRank + 1)) {
      if (selected.has(root)) {
        size++;
        block.push(root);
      } else {
        sizes.push(size);
        roots.push(block);
        size = 1;
        block = [];
      }
    }

    sizes.push(size);
    roots.push(block);
  }

  return Object.freeze({
    levi: standardLeviDatum(group, indices),
    chain,
    classicalRank,
    classicalRoots: Object.freeze(chain.slice(0, classicalRank)),
    blockSizes: Object.freeze(sizes),
    blockRoots: freezeMatrix(roots),
  });
}
