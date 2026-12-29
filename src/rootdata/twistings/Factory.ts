import { checkOptions } from '../../coxeter/Computation.js';
import { checkedWord } from '../../coxeter/Words.js';
import { RootDatum } from '../RootDatum.js';
import { spets, type RootDatumCoset } from '../RootDatumCoset.js';
import { embeddedTwistingRoots } from './Selection.js';
import type { RationalTwistings, RationalTwistingsOptions } from './Types.js';

/**
 * Classify all rational forms of one actual embedded reflection subgroup.
 * Nonempty subsystems use only normalizer/transport orbits and a bounded
 * enumeration of the based quotient; maximal tori reuse indexed native coset
 * axes. No ambient Weyl-group enumeration or Cartesian class array is built.
 * The synchronous twistings API retains its separate shortlex convention.
 * @throws RangeError for an invalid paired embedding/option, unsupported native
 * ambient coset action, or an exhausted explicit computation bound.
 * @example (await rationalTwistings(rootdatum('gl',4),[0])).size; // 2n
 */
export async function rationalTwistings(
  input: RootDatum | RootDatumCoset,
  roots: readonly number[] | RootDatum,
  options: RationalTwistingsOptions = {},
): Promise<RationalTwistings> {
  checkOptions(options, 'rational-twistings');
  let parent: RootDatumCoset;
  if (input instanceof RootDatum) {
    parent = spets(input);
  } else {
    parent = input;
  }
  const selected = embeddedTwistingRoots(parent.W, roots),
    settings = { ...options };
  if (settings.transporter !== undefined) {
    settings.transporter = checkedWord(
      settings.transporter,
      parent.W.semisimpleRank,
      'Twisting transporter',
    );
  }
  Object.freeze(settings);
  const { constructTwistings } = await import('./Construction.js');
  return constructTwistings(parent, selected, settings);
}
