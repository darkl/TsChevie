import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from '../TrialityJordanClass.js';
import type { TrialitySuppliedJordanClass } from '../toral/TrialityToralTypes.js';
import { TrialityA1CharacterExpression } from './TrialityA1Expression.js';
import { trialityA1SeriesDomain } from './TrialityA1SeriesDomain.js';
import type { TrialitySplitA1Character } from './TrialityA1SeriesTypes.js';

/** The ordered split-center [3,*] rows with dual derived group SL2(q^3).
 * The established supplied-class domain and Phi1 character convention are preserved. */
export class TrialitySplitA1CharacterExpression<
  Parameter extends TrialitySuppliedJordanClass = TrialityJordanClass,
> extends TrialityA1CharacterExpression<Parameter, 3, 1> {
  /** Construct the split-center row on an owned marked Jordan class.
   * @throws RangeError for an unsupported row, class owner or lattice frame. */
  constructor(input: RootDatumCoset, character: TrialitySplitA1Character, parameter: Parameter) {
    const domain = trialityA1SeriesDomain(input);
    if (
      !(parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass) ||
      parameter.coset !== input
    ) {
      throw new RangeError('Select a Jordan class of this exact triality owner');
    }
    super(input, character, parameter, domain, 3, 1, [
      { kind: 'not-self-inverse', coordinate: 0, modulus: domain.modulus },
    ]);
  }
}

/** Construct an ordered [3,*] row on an owned marked type-A or involution class, with q formal.
 * The center character has modulus q-1; choose its residue only in specialize().
 * The result keeps separate class conditions, character conditions, individual transports and collected terms.
 * @throws RangeError outside the certified supplied-class or split-center series domain. */
export function trialitySplitA1CharacterExpression<Parameter extends TrialitySuppliedJordanClass>(
  input: RootDatumCoset,
  character: TrialitySplitA1Character,
  parameter: Parameter,
): TrialitySplitA1CharacterExpression<Parameter> {
  return new TrialitySplitA1CharacterExpression(input, character, parameter);
}
