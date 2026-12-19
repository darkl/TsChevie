import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import {
  TrialitySignedToralCharacterExpression,
  type TrialitySignedToralCharacter,
  type TrialitySignedToralCharacterCoordinate,
  type TrialitySignedToralParameterAction,
  type TrialitySignedToralCharacterCondition,
} from './TrialitySignedToral.js';

/** Formal joint character theta of the split cubic torus in ordinary family [6,0]. */
export type TrialitySplitToralCharacter = TrialitySignedToralCharacter;

/** Independent cyclic residues k modulo q³−1 and l modulo q−1, in source order. */
export type TrialitySplitToralCharacterCoordinate = TrialitySignedToralCharacterCoordinate<6>;

/** Polynomial rational-normalizer action on the ordered source residues k,l. */
export type TrialitySplitToralParameterAction = TrialitySignedToralParameterAction;

/** Each nonidentity rational-normalizer action must move the joint character. */
export type TrialitySplitToralCharacterCondition = TrialitySignedToralCharacterCondition;

/** Actual regular toral family [6,0], with positive Deligne–Lusztig sign.
 * theta(a,b) has ordered cyclic exponents k modulo q³−1 and l modulo q−1.
 * The twelve rational-normalizer actions identify labels with trivial stabilizer. */
export class TrialitySplitToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
> extends TrialitySignedToralCharacterExpression<Parameter, 6> {
  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified pairing. */
  constructor(input: RootDatumCoset, character: TrialitySplitToralCharacter, parameter: Parameter) {
    super(input, character, parameter, 6);
  }
}

/** Evaluate named regular toral ordinary family [6,0] in its original triality torus lattice.
 * @throws RangeError outside the documented class or regular-character domain.
 * @example
 * const f = trialitySplitToralCharacterExpression(rootdatum('3D4'), {name:'theta'},
 *   {kind:'unipotent', characteristic:0, label:'71'});
 * f.publishedCharacter.join(','); // "6,0"
 */
export function trialitySplitToralCharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialitySplitToralCharacter,
  parameter: Parameter,
): TrialitySplitToralCharacterExpression<Parameter> {
  return new TrialitySplitToralCharacterExpression(input, character, parameter);
}
