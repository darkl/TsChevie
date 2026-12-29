// Rational reflection-subcoset conventions follow MIT Chevie.jl src/Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { RootDatum } from './RootDatum.js';
import { RootDatumCoset, spets } from './RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from './RootDatumSubcoset.js';
import { rootSubsystem } from './RootSubsystem.js';
import { embeddedTwistingRoots } from './twistings/Selection.js';
import { diagramTwistings } from './twistings/Diagram.js';
import { twistingWords } from './TwistingClasses.js';

/** Resource budget for exact ambient Weyl-group enumeration. */
export interface TwistingsOptions {
  /** Maximum ambient Weyl-group order; checked before enumeration. Defaults to 100000. */
  readonly maximumElements?: number;
}

/**
 * List all lattice-preserving diagram actions on a standalone datum, fixing
 * central characters pointwise. Use the filtered order of the diagram
 * transversals. Distinct conjugate diagram actions remain distinct.
 * @throws RangeError for proper embedded data, exhausted stabilizer bounds
 * or over 10000 forms. Use diagramTwistings for indexed access and bounds.
 * @example twistings(coxgroup('D',4)).map(T=>T.order); // [1,2,2,3,2,3]
 */
export function twistings(input: RootDatum): readonly RootDatumCoset[];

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
  options?: TwistingsOptions,
): readonly RootDatumSubcoset[];

export function twistings(
  input: RootDatum | RootDatumCoset,
  roots?: readonly number[] | RootDatum,
  options: TwistingsOptions = {},
): readonly RootDatumCoset[] {
  if (roots === undefined) {
    if (!(input instanceof RootDatum) || arguments.length !== 1) {
      throw new RangeError('One-argument twistings requires a standalone RootDatum');
    }
    return diagramTwistings(input).toArray();
  }
  return embeddedTwistings(input, roots, options);
}

/** Direct fixed-subsystem path for ordinary character providers. Keeping it
 * separate lets a browser omit the one-argument diagram stabilizer. */
export function embeddedTwistings(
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

  const selected = embeddedTwistingRoots(parent.W, roots);
  const subsystem = rootSubsystem(parent.W, selected);
  const words = twistingWords(
    parent.W,
    subsystem.simpleRootIndices,
    parent.phi,
    options.maximumElements ?? 100_000,
  );
  return Object.freeze(words.map((word) => subspets(parent, selected, word)));
}
