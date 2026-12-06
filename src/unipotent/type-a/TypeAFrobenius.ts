// Type-A diagram conventions follow MIT Chevie.jl Ucl.jl and tbl/weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';

type TypeAFrobeniusAction = 'split' | 'unitary';

/**
 * Classify the normalized action on an A-chain, independently of central tori.
 * Character and ICC conventions take the identity first: A1's graph action is
 * trivial, and a pure torus has an empty chain. Return undefined for other actions
 * so each provider can report its own unsupported-input error.
 */
export function typeAFrobeniusAction(
  group: RootDatum,
  coset?: RootDatumCoset,
): TypeAFrobeniusAction | undefined {
  const indices = group.components[0]?.indices ?? [];

  if (coset === undefined || indices.every((root) => coset.phi[root] === root)) {
    return 'split';
  }

  if (indices.every((root, i) => coset.phi[root] === indices[indices.length - 1 - i])) {
    return 'unitary';
  }

  return undefined;
}
