import { q } from '../../../../../algebra/LaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { TrialityA1CharacterExpression } from './TrialityA1Expression.js';
import { trialityCubicA1SeriesDomain } from './TrialityCubicA1SeriesDomain.js';
import type {
  TrialityCubicCenterA1Character,
  TrialityCubicCenterA1CharacterCondition,
} from './TrialityCubicA1SeriesTypes.js';

/** The two ordered [5,*] ordinary rows, with dual derived group SL2(q).
 * The common character has modulus q^3-1; multiples of q-1 and self-inverse
 * residues lie in other series. The raw split/nonsplit torus coefficients are
 * (1,1)/2 for the trivial dual row and (1,-1)/2 for Steinberg. */
export class TrialityCubicCenterA1CharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> extends TrialityA1CharacterExpression<Parameter, 5, 3, TrialityCubicCenterA1CharacterCondition> {
  /** Construct the q-symbolic row on native unipotence, regular points or certified mixed classes.
   * @throws RangeError for an unsupported row, supplied class, owner, Green provider or lattice. */
  constructor(
    input: RootDatumCoset,
    character: TrialityCubicCenterA1Character,
    parameter: Parameter,
  ) {
    const domain = trialityCubicA1SeriesDomain(input);
    super(input, character, parameter, domain, 5, 3, [
      { kind: 'not-self-inverse', coordinate: 0, modulus: domain.modulus },
      { kind: 'not-divisible', coordinate: 0, divisor: q.sub(1) },
    ]);
  }
}

/** Construct an ordered cubic-center [5,0]/[5,1] formula with q and theta formal.
 * Select the cyclic exponent only in specialize(); class existence, character
 * exclusions, individual connected transports and collected terms remain distinct.
 * @throws RangeError outside the certified triality class and cubic-center series domains. */
export function trialityCubicCenterA1CharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialityCubicCenterA1Character,
  parameter: Parameter,
): TrialityCubicCenterA1CharacterExpression<Parameter> {
  return new TrialityCubicCenterA1CharacterExpression(input, character, parameter);
}
