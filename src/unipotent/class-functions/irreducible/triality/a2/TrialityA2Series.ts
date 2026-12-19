import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { TrialityA2CharacterExpression } from './TrialityA2Expression.js';
import { trialityA2SeriesDomain } from './TrialityA2SeriesDomain.js';
import type { TrialitySplitA2Character } from './TrialityA2SeriesTypes.js';

/** The three ordinary split-A2 dual-centralizer rows [4,0..2], with their common Phi3 character. */
export class TrialitySplitA2CharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> extends TrialityA2CharacterExpression<Parameter, 4, 3> {
  /** Build an ordered split-A2 row on a certified native or marked rational class.
   * @throws RangeError for an unsupported partition, class/owner, provider or lattice frame. */
  constructor(input: RootDatumCoset, character: TrialitySplitA2Character, parameter: Parameter) {
    super(input, character, parameter, trialityA2SeriesDomain(input), 4, 3);
  }
}

/** Construct an ordered [4,*] row with one formal Phi3 character and the selected dual A2 partition.
 * Class availability and the nonzero character condition remain separate from collected theta terms.
 * @throws RangeError outside the certified triality class and dual split-A2 domains. */
export function trialitySplitA2CharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialitySplitA2Character,
  parameter: Parameter,
): TrialitySplitA2CharacterExpression<Parameter> {
  return new TrialitySplitA2CharacterExpression(input, character, parameter);
}
