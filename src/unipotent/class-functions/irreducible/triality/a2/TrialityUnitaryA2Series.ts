import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { TrialityA2CharacterExpression } from './TrialityA2Expression.js';
import { trialityUnitaryA2SeriesDomain } from './TrialityA2SeriesDomain.js';
import type { TrialityUnitaryA2Character } from './TrialityUnitaryA2SeriesTypes.js';

/** The three ordered unitary-A2 ordinary rows [9,0..2], at every prime power.
 * The shared type-A transform includes the preferred Weyl extension, singleton Fourier phase
 * and epsilon_G*epsilon_C. Its physical return tori retain minus identity on the full lattice. */
export class TrialityUnitaryA2CharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> extends TrialityA2CharacterExpression<Parameter, 9, 6> {
  /** Construct the exact row on native unipotence, regular torus points or certified marked classes.
   * @throws RangeError for an unsupported partition, class/owner, provider or lattice frame. */
  constructor(input: RootDatumCoset, character: TrialityUnitaryA2Character, parameter: Parameter) {
    super(input, character, parameter, trialityUnitaryA2SeriesDomain(input), 9, 6);
  }
}

/** Construct an ordered [9,*] row with one formal Phi6 character and the selected dual unitary A2 partition.
 * The type-A provider fixes the preferred-extension and singleton Fourier factors before term collection.
 * Class availability and the nonzero character condition remain separate from the value.
 * @throws RangeError outside the certified supplied-class or unitary-A2 series domain. */
export function trialityUnitaryA2CharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialityUnitaryA2Character,
  parameter: Parameter,
): TrialityUnitaryA2CharacterExpression<Parameter> {
  return new TrialityUnitaryA2CharacterExpression(input, character, parameter);
}
