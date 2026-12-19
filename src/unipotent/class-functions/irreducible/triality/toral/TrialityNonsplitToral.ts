import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import {
  TrialitySignedToralCharacterExpression,
  type TrialitySignedToralCharacter,
  type TrialitySignedToralCharacterCoordinate,
  type TrialitySignedToralParameterAction,
  type TrialitySignedToralCharacterCondition,
} from './TrialitySignedToral.js';

/** Formal joint character theta on the two norm-one groups of ordinary family [15,0]. */
export type TrialityNonsplitToralCharacter = TrialitySignedToralCharacter;

/** Ordered k modulo q³+1 in degree six and l modulo q+1 in degree two. */
export type TrialityNonsplitToralCharacterCoordinate = TrialitySignedToralCharacterCoordinate<15>;

/** Polynomial action on (k,l), with the first column reduced modulo q³+1 and the second modulo q+1. */
export type TrialityNonsplitToralParameterAction = TrialitySignedToralParameterAction;

/** Each nonidentity rational-normalizer action must move the joint character. */
export type TrialityNonsplitToralCharacterCondition = TrialitySignedToralCharacterCondition;

/** Regular toral ordinary family [15,0] with source Frobenius −F and positive sign.
 * For g of order q³+1 and h=g^(q²−q+1), theta(g^A,h^B) has phase
 * Ak/(q³+1) + Bl/(q+1) in turns. Rows are free orbits of the twelve
 * rational-normalizer actions. At q=2 there is no such orbit. */
export class TrialityNonsplitToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
> extends TrialitySignedToralCharacterExpression<Parameter, 15> {
  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified pairing. */
  constructor(
    input: RootDatumCoset,
    character: TrialityNonsplitToralCharacter,
    parameter: Parameter,
  ) {
    super(input, character, parameter, 15);
  }
}

/** Evaluate regular triality family [15,0] with the ordered norm-one character parameters [k,l].
 * The formula retains the original lattice, class conditions and individual Green contributions.
 * @throws RangeError for unsupported class data or an invalid character name or source.
 * @example
 * const f = trialityNonsplitToralCharacterExpression(rootdatum('3D4'), {name:'theta'},
 *   {kind:'unipotent', characteristic:2, label:'62(11)'});
 * f.specialize({fieldSize:4, character:[5,1], eigenvalues:{}}).value.equals(1); // true
 */
export function trialityNonsplitToralCharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialityNonsplitToralCharacter,
  parameter: Parameter,
): TrialityNonsplitToralCharacterExpression<Parameter> {
  return new TrialityNonsplitToralCharacterExpression(input, character, parameter);
}
