import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import {
  TrialityPhiSquaredToralCharacterExpression,
  type TrialityPhiSquaredToralCharacter,
  type TrialityPhiSquaredToralCharacterCoordinate,
  type TrialityPhiSquaredToralParameterAction,
  type TrialityPhiSquaredToralCharacterCondition,
} from './TrialityPhiSquaredToral.js';

/** Formal joint character theta of the Phi6-squared source torus. */
export type TrialityPhi6SquaredToralCharacter = TrialityPhiSquaredToralCharacter;

/** Two ordered cyclic residues modulo q²−q+1, in a degree-6 chart. */
export type TrialityPhi6SquaredToralCharacterCoordinate =
  TrialityPhiSquaredToralCharacterCoordinate<6>;

/** Polynomial rational-normalizer action on the ordered source residues k,l. */
export type TrialityPhi6SquaredToralParameterAction = TrialityPhiSquaredToralParameterAction;

/** A nonidentity rational-normalizer action must not fix the named row parameters. */
export type TrialityPhi6SquaredToralCharacterCondition = TrialityPhiSquaredToralCharacterCondition;

/** Actual ordinary family [13,0], using its full original torus lattice.
 * The two ordered periods are q²−q+1; every nonidentity rational-normalizer stabilizer
 * is excluded independently of class availability and the value. */
export class TrialityPhi6SquaredToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
> extends TrialityPhiSquaredToralCharacterExpression<Parameter, 13, 6> {
  /** Construct on a native unipotent, owned regular or certified marked rational class.
   * @throws RangeError for invalid owners, names, unsupported classes or an uncertified source pairing. */
  constructor(
    input: RootDatumCoset,
    character: TrialityPhi6SquaredToralCharacter,
    parameter: Parameter,
  ) {
    super(input, character, parameter, 13, 6);
  }
}

/** Evaluate named regular toral ordinary family [13,0] in the caller's triality lattice.
 * @throws RangeError outside the documented class or regular-character domain.
 * @example
 * const f = trialityPhi6SquaredToralCharacterExpression(rootdatum('3D4'), {name:'theta'},
 *   {kind:'unipotent', characteristic:0, label:'71'});
 * f.publishedCharacter.join(','); // "13,0"
 */
export function trialityPhi6SquaredToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
>(
  input: RootDatumCoset,
  character: TrialityPhi6SquaredToralCharacter,
  parameter: Parameter,
): TrialityPhi6SquaredToralCharacterExpression<Parameter> {
  return new TrialityPhi6SquaredToralCharacterExpression(input, character, parameter);
}
