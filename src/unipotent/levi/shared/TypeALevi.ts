// Type-A Levi conventions follow MIT Chevie.jl Lusztig.jl and Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, type Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { standardLeviDatum } from './LeviInput.js';

/** Standard type-A blocks in the caller's paired lattice and simple-root frame. */
export interface TypeAStandardLevi {
  readonly levi: RootDatum;
  readonly chain: readonly number[];
  readonly blockSizes: readonly number[];
  readonly blockRoots: Matrix;
}

/** The connected type A chain starting at the lower numbered endpoint. */
export function typeAChain(group: RootDatum): readonly number[] {
  const n = group.semisimpleRank;

  if (n <= 1) {
    return Object.freeze(Array.from({ length: n }, (_, i) => i));
  }

  const neighbors = (i: number): readonly number[] =>
    group.cartan[i].flatMap((v, j) => {
      if (i !== j && v !== 0) {
        return [j];
      }

      return [];
    });
  const endpoints = group.cartan.flatMap((_, i) => (neighbors(i).length === 1 ? [i] : []));
  const result = [Math.min(...endpoints)];

  while (result.length < n) {
    result.push(neighbors(result[result.length - 1]).find((i) => !result.includes(i))!);
  }

  return Object.freeze(result);
}

/**
 * Cut the oriented A-chain at unselected simple roots, retaining singleton GL
 * blocks as well as semisimple components. The lower-numbered endpoint fixes
 * orientation under a reordered input frame. Subsetting paired rows leaves
 * coupled central quotients and every ambient lattice direction intact.
 */
export function typeAStandardLevi(group: RootDatum, indices: readonly number[]): TypeAStandardLevi {
  const chain = typeAChain(group);
  const selected = new Set(indices);
  const sizes: number[] = [];
  const roots: number[][] = [];
  let size = 1;
  let block: number[] = [];

  for (const root of chain) {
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

  const levi = standardLeviDatum(group, indices);

  return Object.freeze({
    levi,
    chain,
    blockSizes: Object.freeze(sizes),
    blockRoots: freezeMatrix(roots),
  });
}
