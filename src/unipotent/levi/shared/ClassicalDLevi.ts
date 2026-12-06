// Standard classical Levi conventions follow MIT Chevie.jl Lusztig.jl and Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { classicalDGraphFrames } from '../../type-d/ClassicalDCharacters.js';
import { standardLeviDatum } from './LeviInput.js';
import type { ClassicalStandardLevi } from './ClassicalLevi.js';

/** A D-fork Levi with its initial orthogonal support and an oriented GL tail. */
export interface ClassicalDStandardLevi extends ClassicalStandardLevi {
  readonly forkOrientation: 0 | 1;
}

/**
 * Choose the D fork whose first two ends are exchanged by root Frobenius.
 * The remaining roots are fixed. Preserve the caller's numbering and freeze
 * the selected frame, independently of the full central Frobenius order.
 * @throws RangeError unless the root action is an order-two D fork involution.
 */
export function twistedDForkFrame(group: RootDatum, coset: RootDatumCoset): readonly number[] {
  const frame = classicalDGraphFrames(group).find(
    (order) =>
      coset.phi[order[0]] === order[1] &&
      coset.phi[order[1]] === order[0] &&
      order.slice(2).every((root) => coset.phi[root] === root),
  );

  if (frame === undefined) {
    throw new RangeError('D Levi induction requires an order-two fork Frobenius');
  }

  return Object.freeze([...frame]);
}

/**
 * Cut a canonical D fork. Both selected ends give an initial D_b segment,
 * including D2=A1 x A1 and D3=A3. Otherwise the selected end and tail form
 * an A chain. Preserve its end orientation to distinguish split D classes.
 * The classical support is sorted in input order, matching its catalog frame.
 * An optional canonical fork order transports an order-two D action in the caller frame.
 */
export function classicalDStandardLevi(
  group: RootDatum,
  indices: readonly number[],
  chain: readonly number[] = group.components[0].indices,
): ClassicalDStandardLevi {
  const selected = new Set(indices);
  let rank = 0;
  let forkOrientation: 0 | 1 = 0;

  if (selected.has(chain[0]) && selected.has(chain[1])) {
    rank = 2;

    while (rank < chain.length && selected.has(chain[rank])) {
      rank++;
    }
  }

  let path: readonly number[] = [];

  if (rank === 0) {
    let end = chain[0];

    if (selected.has(chain[1])) {
      end = chain[1];
      forkOrientation = 1;
    }

    path = [end, ...chain.slice(2)];
  } else if (rank < chain.length) {
    path = chain.slice(rank + 1);
  }

  const sizes: number[] = [];
  const roots: number[][] = [];

  if (rank < chain.length) {
    let size = 1;
    let block: number[] = [];

    for (const root of path) {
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
    classicalRank: rank,
    classicalRoots: Object.freeze(chain.slice(0, rank).sort((a, b) => a - b)),
    forkOrientation,
    blockSizes: Object.freeze(sizes),
    blockRoots: freezeMatrix(roots),
  });
}
