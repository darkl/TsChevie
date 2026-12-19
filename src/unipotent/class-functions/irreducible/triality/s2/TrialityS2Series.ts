import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational, safeNumber } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { moduloOne } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../../symbolic/EigenvalueSpecialization.js';
import { thetaExpression } from '../../../symbolic/SymbolicElementArithmetic.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import { trialityClassInput } from '../classes/TrialityClassInput.js';
import { trialityClassContributions } from '../classes/TrialityClassContributions.js';
import type { TrialityClassData, TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { trialitySeriesDegree } from '../series/TrialitySeriesTerms.js';
import { trialitySeriesValue } from '../series/TrialitySeriesSpecialization.js';
import { trialityS2SeriesDomain } from './TrialityS2SeriesDomain.js';
import type {
  SpecializedTrialityInvolutionCharacter,
  TrialityInvolutionCharacter,
  TrialityInvolutionCharacterContribution,
  TrialityInvolutionCharacterTerm,
  TrialityInvolutionCombination,
} from './TrialityS2SeriesTypes.js';

/**
 * The four ordered odd-q ordinary rows [2,0..3], with degrees D*(1,q,q^3,q^4).
 * The dual involution centralizer has rank-one return factors over F_q and F_(q^3).
 * Its four unipotent rows give a signed four-torus transform of raw R_T(theta).
 * Each prescribed quadratic theta uses the caller's full lattice; no character table is loaded.
 * See Deriziotis–Michler, Theorem 4.3 / Table 4.4 and docs/triality-character-values.md.
 */
export class TrialityInvolutionCharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> {
  readonly coset: RootDatumCoset;
  readonly character: TrialityInvolutionCharacter;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [2, 0 | 1 | 2 | 3];
  readonly degree: LaurentPolynomial;
  /** The marked dual point is this original-X vector divided by two, modulo X. */
  readonly dualPointNumerator: readonly number[];
  readonly dualCentralizerRoots: readonly number[];
  readonly combination: readonly TrialityInvolutionCombination[];
  readonly contributions: readonly TrialityInvolutionCharacterContribution[];
  readonly terms: readonly TrialityInvolutionCharacterTerm[];
  /** The dual involution row exists only in odd characteristic, independently of class availability. */
  readonly characterConditions: readonly SymbolicClassCondition[];
  readonly #data: TrialityClassData<Parameter>;

  /** Construct an ordered row on native unipotence, a regular torus point or a marked Jordan class.
   * @throws RangeError for an unsupported row, class/owner, even characteristic or lattice frame. */
  constructor(input: RootDatumCoset, character: TrialityInvolutionCharacter, parameter: Parameter) {
    const domain = trialityS2SeriesDomain(input);
    const data = trialityClassInput(input, parameter);
    if (data.characteristic === 2) {
      throw new RangeError('The dual involution series requires odd characteristic');
    }
    if (
      (character.overQ !== 'trivial' && character.overQ !== 'steinberg') ||
      (character.overQ3 !== 'trivial' && character.overQ3 !== 'steinberg')
    ) {
      throw new RangeError('Select trivial or Steinberg separately over q and q^3');
    }
    const row = (Number(character.overQ === 'steinberg') +
      2 * Number(character.overQ3 === 'steinberg')) as 0 | 1 | 2 | 3;
    const combination = Object.freeze(
      domain.returns.map((entry) => {
        let sign = 1;
        if (character.overQ === 'steinberg' && !entry.splitOverQ) {
          sign = -sign;
        }
        if (character.overQ3 === 'steinberg' && !entry.splitOverQ3) {
          sign = -sign;
        }
        return Object.freeze({
          torus: entry.torus,
          splitOverQ: entry.splitOverQ,
          splitOverQ3: entry.splitOverQ3,
          twiceCharacterWeight: entry.twiceCharacterWeight,
          coefficient: new Rational(sign, 4),
        });
      }),
    );
    const contributions = combination.flatMap((entry) =>
      trialityClassContributions(entry.torus, data).map((transport) =>
        Object.freeze({
          torus: entry.torus,
          transport,
          coefficient: new RationalLaurentPolynomial(
            transport.coefficient.mul(entry.coefficient.numerator),
            4,
          ),
          theta: thetaExpression(transport.point.map((x) => x.expression)),
          twiceCharacterWeight: entry.twiceCharacterWeight,
        }),
      ),
    );
    const degree = trialitySeriesDegree(
      domain.returns.map((entry) => entry.rawDegree),
      combination,
      4n,
    );
    this.coset = input;
    this.character = Object.freeze({ ...character });
    this.parameter = data.parameter;
    this.#data = data;
    this.characterConditions = Object.freeze([
      Object.freeze({ kind: 'characteristic-not', prime: 2 }),
    ]);
    this.publishedCharacter = Object.freeze([2, row]);
    this.degree = degree;
    this.dualPointNumerator = domain.dualPointNumerator;
    this.dualCentralizerRoots = domain.dualCentralizerRoots;
    this.combination = combination;
    this.contributions = Object.freeze(contributions);
    this.terms = Object.freeze(
      contributions.map(({ coefficient, theta, twiceCharacterWeight }) =>
        Object.freeze({ coefficient, theta, twiceCharacterWeight }),
      ),
    );
    Object.freeze(this);
  }

  /** Availability of the supplied class, independent of a zero ordinary value. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.#data.conditions;
  }

  /** Evaluate the prescribed quadratic pairings exactly after validating the rational class.
   * No character residues are selectable in this isolated series.
   * @throws RangeError for an incompatible field/class or a character override. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedTrialityInvolutionCharacter {
    const { q: fieldSize, values } = validatedEigenvalues(
      this.#data.coordinates,
      this.conditions,
      options,
    );
    if (fieldSize % 2n === 0n) {
      throw new RangeError('The dual involution series requires odd characteristic');
    }
    if (options.character !== undefined && options.character.length !== 0) {
      throw new RangeError('The involution-series torus characters are prescribed, not selectable');
    }
    const terms = this.terms.map((term) => {
      const phase = moduloOne(
        term.theta.argument.reduce((sum, argument, i) => {
          const weight = term.twiceCharacterWeight[i].evaluate(fieldSize).div(2).toBigInt();
          return sum.add(eigenvaluePhase(argument, fieldSize, values).mul(weight));
        }, new Rational(0)),
      );
      const theta = CyclotomicNumber.rootOfUnity(
        safeNumber(phase.denominator),
        safeNumber(phase.numerator),
      );
      return { coefficient: term.coefficient.evaluate(fieldSize), theta };
    });
    return trialitySeriesValue(fieldSize, terms);
  }
}

/** Construct one of the four dual [2,*] ordinary rows, with q formal and both return fields explicit.
 * overQ and overQ3 independently select trivial or Steinberg; the quadratic torus characters are prescribed.
 * Supplied class labels [2,j] form a separate axis, and individual transports retain their lattice weights.
 * @throws RangeError outside the documented supplied-class, odd-q or paired-lattice domain. */
export function trialityInvolutionCharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialityInvolutionCharacter,
  parameter: Parameter,
): TrialityInvolutionCharacterExpression<Parameter> {
  return new TrialityInvolutionCharacterExpression(input, character, parameter);
}
