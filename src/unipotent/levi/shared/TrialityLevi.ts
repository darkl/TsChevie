// Triality coset classes follow MIT Chevie.jl tbl/weyl3d4.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { multiply, type Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';

// Nontrivial root-permutation cycle lengths and multiplicities distinguish
// all seven W(D4) triality coset classes, in the existing character-table order.
const cycleProfiles: readonly string[] = Object.freeze([
  '2:2,6:3',
  '3:6',
  '2:3,6:3',
  '2:3,3:2,6:2',
  '12:2',
  '3:8',
  '6:4',
]);

/** Recognize the order-three action on the D4 roots, independently of any central Frobenius order. */
export function hasTrialityRootAction(group: RootDatum, coset: RootDatumCoset): boolean {
  const roots = group.components[0].indices;
  return (
    roots.length === 4 &&
    roots.some((root) => coset.phi[root] !== root) &&
    roots.every((root) => coset.phi[coset.phi[coset.phi[root]]] === root)
  );
}

/**
 * Locate an ambient wF in the seven preferred triality classes by its action
 * on all 24 roots. Cycle type is invariant under paired-root reordering and
 * reversal of the graph orientation. Central directions never enter the key.
 * @throws RangeError when the matrix fails to preserve the ambient roots or its cycle profile is outside triality.
 */
export function trialityCosetClass(group: RootDatum, action: Matrix): number {
  const positions = new Map(group.roots.map((root, i) => [root.join(','), i]));
  const permutation = multiply(group.roots, action).map((root) => {
    const position = positions.get(root.join(','));

    if (position === undefined) {
      throw new RangeError('Triality Levi Frobenius must preserve the ambient roots');
    }

    return position;
  });
  const seen = new Set<number>();
  const counts = new Map<number, number>();

  for (let first = 0; first < permutation.length; first++) {
    if (seen.has(first)) {
      continue;
    }

    let current = first;
    let length = 0;

    do {
      seen.add(current);
      length++;
      current = permutation[current];
    } while (current !== first);

    if (length > 1) {
      counts.set(length, (counts.get(length) ?? 0) + 1);
    }
  }

  const key = [...counts]
    .sort(([a], [b]) => a - b)
    .map(([length, count]) => `${length}:${count}`)
    .join(',');
  const index = cycleProfiles.indexOf(key);

  if (index < 0) {
    throw new RangeError('Unrecognized triality Weyl-coset root cycle profile');
  }

  return index;
}
