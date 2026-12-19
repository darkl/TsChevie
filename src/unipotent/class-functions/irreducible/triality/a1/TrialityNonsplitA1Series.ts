import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { TrialityA1CharacterExpression } from './TrialityA1Expression.js';
import { trialityNonsplitA1SeriesDomain } from './TrialityA1SeriesDomain.js';
import type { TrialityNonsplitA1Character } from './TrialityNonsplitA1SeriesTypes.js';

/** The ordered nonsplit-center [7,0]/[7,1] ordinary rows, with dual derived group SL2(q^3).
 * Their coefficients on the physical negative-F return tori are (-1,-1)/2 and (1,-1)/2.
 * The center character has modulus q+1; self-inverse residues belong to other series. */
export class TrialityNonsplitA1CharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> extends TrialityA1CharacterExpression<Parameter, 7, 2> {
  /** Build the row on native unipotence, regular torus points or certified marked rational classes.
   * @throws RangeError for unsupported rows, class/owner, provider or lattice data. */
  constructor(input: RootDatumCoset, character: TrialityNonsplitA1Character, parameter: Parameter) {
    const domain = trialityNonsplitA1SeriesDomain(input);
    super(input, character, parameter, domain, 7, 2, [
      { kind: 'not-self-inverse', coordinate: 0, modulus: domain.modulus },
    ]);
  }
}

/** Construct an ordered [7,*] row using one formal norm-one center character of modulus q+1.
 * Accepts native unipotence, owned regular points and certified marked classes; choose the residue in specialize().
 * The result retains every connected transport before equal formal arguments are collected.
 * @throws RangeError outside the certified triality class and nonsplit-center domains. */
export function trialityNonsplitA1CharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialityNonsplitA1Character,
  parameter: Parameter,
): TrialityNonsplitA1CharacterExpression<Parameter> {
  return new TrialityNonsplitA1CharacterExpression(input, character, parameter);
}
