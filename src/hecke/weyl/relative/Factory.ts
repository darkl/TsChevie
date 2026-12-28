import type { Coxeter, Word } from '../../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';

/** The based complement of W_J as a Coxeter group, with its actual embedding. */
export interface WeylRelativeGroup {
  /** Ambient group with the supplied generator numbering. */
  readonly parent: Coxeter;
  /** Standard parabolic subset J in input order. */
  readonly parabolicIndices: readonly number[];
  /** Complementary nodes in the order of the relative simple generators. */
  readonly relativeIndices: readonly number[];
  /** The relative Coxeter system on the root space modulo the span of J. */
  readonly group: Coxeter;
  /** Ambient reduced words of the relative simple reflections in the same order. */
  readonly generatorImages: readonly Word[];
  /** Lift a relative word to the unique based representative and reduce it in the parent. */
  toParent(word: Word): Word;
  /** Invert the lift on the stabilizer of the positive simple base J.
   * @throws RangeError for a parent word outside that complement. */
  fromParent(word: Word): Word;
  /** Project any normalizer word modulo W_J to a reduced relative word.
   * @throws RangeError for a word outside the normalizer. */
  project(word: Word): Word;
}

/** A relative Coxeter group with the induced diagram action of its parent. */
export interface WeylRelativeCoset extends WeylRelativeGroup {
  /** Original normalized action on both ambient lattices. */
  readonly parentCoset: RootDatumCoset;
  /** Based action on the relative Coxeter system, suitable for weylCosetTable. */
  readonly coset: RootDatumCoset;
  /** Lift a relative word followed by the induced action to a rational parabolic
   * subcoset in the original parent lattices. The word defaults to the identity. */
  subcoset(word?: Word): RootDatumSubcoset;
}

function snapshot(indices: readonly number[]): readonly number[] {
  if (!Array.isArray(indices)) {
    throw new RangeError('Expected an array of standard parabolic indices');
  }
  return Object.freeze(Array.from<number>(indices));
}

/** Construct N_W(W_J)/W_J for a distinguished subset J of the simple generators.
 * Each longest-element step from J must return to J. No group enumeration is needed.
 * @throws RangeError for invalid, repeated or nondistinguished nodes. */
export async function weylRelativeGroup(
  parent: Coxeter,
  parabolicIndices: readonly number[],
): Promise<WeylRelativeGroup> {
  const nodes = snapshot(parabolicIndices),
    { relativeGroup } = await import('./Relative.js');
  return relativeGroup(parent, nodes);
}

/** Induce the normalized parent action on a distinguished standard quotient.
 * @throws RangeError for invalid, repeated, moved or nondistinguished nodes. */
export async function weylRelativeCoset(
  parent: RootDatumCoset,
  parabolicIndices: readonly number[],
): Promise<WeylRelativeCoset> {
  const nodes = snapshot(parabolicIndices),
    { relativeCoset } = await import('./Relative.js');
  return relativeCoset(parent, nodes);
}
