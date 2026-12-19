import { q } from '../../../../../algebra/LaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { TrialityA1CharacterExpression } from './TrialityA1Expression.js';
import { trialityNonsplitCubicA1SeriesDomain } from './TrialityCubicA1SeriesDomain.js';
import type {
  TrialityNonsplitCubicCenterA1Character,
  TrialityNonsplitCubicCenterA1CharacterCondition,
} from './TrialityNonsplitCubicA1SeriesTypes.js';

/** Ordered [10,*] ordinary rows, with SL2(q) dual derived group and a nonsplit cubic center.
 * The two physical tori have actions -F and r_beta(-F). Their raw coefficients
 * are (-1,-1)/2 for the dual trivial row and (1,-1)/2 for Steinberg.
 * The character modulus is q^3+1, excluding multiples of q+1 and self-inverse residues. */
export class TrialityNonsplitCubicCenterA1CharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> extends TrialityA1CharacterExpression<
  Parameter,
  10,
  6,
  TrialityNonsplitCubicCenterA1CharacterCondition
> {
  /** Construct a formal ordinary value on native unipotence, regular points or certified mixed classes.
   * @throws RangeError for an unsupported row, supplied class, owner, Green provider or paired lattice. */
  constructor(
    input: RootDatumCoset,
    character: TrialityNonsplitCubicCenterA1Character,
    parameter: Parameter,
  ) {
    const domain = trialityNonsplitCubicA1SeriesDomain(input);
    super(input, character, parameter, domain, 10, 6, [
      { kind: 'not-self-inverse', coordinate: 0, modulus: domain.modulus },
      { kind: 'not-divisible', coordinate: 0, divisor: q.add(1) },
    ]);
  }
}

/** Construct an ordered [10,0]/[10,1] character with q and theta formal, preserving every transport.
 * Choose k modulo q^3+1 only in specialize(); k and -k label the same row.
 * Supplied-class existence, residue exclusions, torus misses and Green cancellations stay separate.
 * @throws RangeError outside the certified triality supplied-class and nonsplit cubic-center domains. */
export function trialityNonsplitCubicCenterA1CharacterExpression<
  Parameter extends TrialityOrdinaryClass,
>(
  input: RootDatumCoset,
  character: TrialityNonsplitCubicCenterA1Character,
  parameter: Parameter,
): TrialityNonsplitCubicCenterA1CharacterExpression<Parameter> {
  return new TrialityNonsplitCubicCenterA1CharacterExpression(input, character, parameter);
}
