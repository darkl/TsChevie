import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import type { TrialityJordanClass } from '../TrialityJordanClass.js';
import { TrialityA1CharacterExpression } from './TrialityA1Expression.js';
import { trialityA1SeriesDomain } from './TrialityA1SeriesDomain.js';
import type { TrialitySplitA1Character } from './TrialityA1SeriesTypes.js';

/** The split-center rows [3,0] and [3,1] of dual derived group SL2(q^3).
 * The trivial and Steinberg rows use the half-sum and half-difference of the two return tori. */
export class TrialitySplitA1CharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityJordanClass,
> extends TrialityA1CharacterExpression<Parameter, 3, 1> {
  /** Evaluate on a native unipotent label, an owned regular point or a certified marked class.
   * @throws RangeError for an unsupported row, label, class owner or lattice frame. */
  constructor(input: RootDatumCoset, character: TrialitySplitA1Character, parameter: Parameter) {
    const domain = trialityA1SeriesDomain(input);
    super(input, character, parameter, domain, 3, 1, [
      { kind: 'not-self-inverse', coordinate: 0, modulus: domain.modulus },
    ]);
  }
}

/** Construct an ordered [3,*] row on native unipotent, owned regular or marked Jordan input.
 * Choose the center exponent k modulo q-1 at specialization, subject to 2k nonzero.
 * The result keeps class and character conditions separate, even on a torus miss.
 * @throws RangeError outside the certified supplied-class or split-center series domain. */
export function trialitySplitA1CharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialitySplitA1Character,
  parameter: Parameter,
): TrialitySplitA1CharacterExpression<Parameter> {
  return new TrialitySplitA1CharacterExpression(input, character, parameter);
}
