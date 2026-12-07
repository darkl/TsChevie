// Rational reflection-subcoset conventions follow MIT Chevie.jl src/Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { RootDatum } from './RootDatum.js';
import { RootDatumCoset, spets } from './RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from './RootDatumSubcoset.js';
import { rootSubsystem } from './RootSubsystem.js';
import { twistingWords } from './TwistingClasses.js';

/** Resource budget for exact ambient Weyl-group enumeration. */
export interface TwistingsOptions {
  /** Maximum ambient Weyl-group order; checked before enumeration. Defaults to 100000. */
  readonly maximumElements?: number;
}

function embeddedRoots(W: RootDatum, input: readonly number[] | RootDatum): number[] {
  if (!(input instanceof RootDatum)) {
    return [...input];
  }

  if (input.rank !== W.rank) {
    throw new RangeError('An embedded subsystem must retain the full ambient lattice rank');
  }

  const locate = new Map(W.roots.map((root, i) => [root.join(','), i]));
  return input.simpleroots.map((root, i) => {
    const index = locate.get(root.join(','));

    if (
      index === undefined ||
      !W.coroots[index].every((entry, j) => entry === input.simplecoroots[i][j])
    ) {
      throw new RangeError('Subsystem roots and paired coroots must be embedded in the parent');
    }

    return index;
  });
}

/**
 * Enumerate rational forms of an embedded reflection subgroup, up to normalizer conjugacy.
 * Select arbitrary zero-based ambient roots, or supply a paired subsystem datum
 * in the same full lattice bases. Forms are the twisted conjugacy classes of
 * N_W(R)/W(R); the result is empty when F(R) is not Weyl-conjugate to R.
 * Each immutable subspets result retains the embedding, parent and full wF matrix.
 * Representatives use the shortest lexicographically first ambient word in
 * each quotient class, sorted by that shortlex order. The empty root set lists tori.
 * @throws RangeError for an invalid paired embedding or root index, or if the
 * ambient Weyl group exceeds maximumElements (default 100000).
 * @example twistings(rootdatum('gl',3),[]).map(T=>T.order); // [1,2,3]
 */
export function twistings(
  input: RootDatum | RootDatumCoset,
  roots: readonly number[] | RootDatum,
  options: TwistingsOptions = {},
): readonly RootDatumSubcoset[] {
  let parent: RootDatumCoset;

  if (input instanceof RootDatum) {
    parent = spets(input);
  } else {
    parent = input;
  }

  const selected = embeddedRoots(parent.W, roots);
  const subsystem = rootSubsystem(parent.W, selected);
  const words = twistingWords(
    parent.W,
    subsystem.simpleRootIndices,
    parent.phi,
    options.maximumElements ?? 100_000,
  );
  return Object.freeze(words.map((word) => subspets(parent, selected, word)));
}
