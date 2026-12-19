import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational, integer } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import {
  partitionCentralizer,
  symmetricCharacter,
} from '../../../../classical/characters/SymmetricCharacters.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import { specializeExpressionTerms } from '../../../symbolic/EigenvalueSpecialization.js';
import { expressionKey, thetaExpression } from '../../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import { trialityClassInput } from '../classes/TrialityClassInput.js';
import { trialityClassContributions } from '../classes/TrialityClassContributions.js';
import type { TrialityClassData, TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { trialityCharacterIdentifier, trialityWeightValue } from '../TrialityInput.js';
import { trialityA2SeriesDomain } from './TrialityA2SeriesDomain.js';
import type {
  SpecializedTrialitySplitA2Character,
  TrialitySplitA2Character,
  TrialitySplitA2CharacterCondition,
  TrialitySplitA2CharacterCoordinate,
  TrialitySplitA2CharacterTerm,
  TrialitySplitA2Combination,
  TrialitySplitA2Contribution,
} from './TrialityA2SeriesTypes.js';

const rows = [
  { parts: Object.freeze([3] as const), index: 0 },
  { parts: Object.freeze([2, 1] as const), index: 1 },
  { parts: Object.freeze([1, 1, 1] as const), index: 2 },
] as const;

/**
 * Ordinary split-A2 dual-centralizer rows [4,0..2], for every prime power.
 * The three type-A unipotent rows give sum_w chi_lambda(w) R_Tw(theta)/6.
 * A single original-X weight fixes theta on all three return tori; no character table is loaded.
 * See Deriziotis–Michler, Theorem 4.3 / Table 4.4 and the triality character guide.
 */
export class TrialitySplitA2CharacterExpression<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> {
  readonly coset: RootDatumCoset;
  readonly character: TrialitySplitA2Character;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [4, 0 | 1 | 2];
  readonly degree: LaurentPolynomial;
  /** Common character of order Phi3(q), in the caller's original integral X basis. */
  readonly characterWeight: readonly number[];
  /** The dual point is lambda(q)/Phi3(q) modulo X; its zero coroots define the split A2 factor. */
  readonly dualPointNumerator: readonly LaurentPolynomial[];
  readonly dualCentralizerRoots: readonly number[];
  readonly characterCoordinates: readonly TrialitySplitA2CharacterCoordinate[];
  readonly characterConditions: readonly TrialitySplitA2CharacterCondition[];
  readonly combination: readonly TrialitySplitA2Combination[];
  readonly contributions: readonly TrialitySplitA2Contribution[];
  readonly terms: readonly TrialitySplitA2CharacterTerm[];
  readonly #data: TrialityClassData<Parameter>;

  /** Build an ordered row on native unipotence, a regular torus point or a certified marked class.
   * @throws RangeError for an unsupported partition, class/owner, provider or lattice frame. */
  constructor(input: RootDatumCoset, character: TrialitySplitA2Character, parameter: Parameter) {
    const domain = trialityA2SeriesDomain(input);
    const data = trialityClassInput(input, parameter);
    const row = rows.find((r) => JSON.stringify(r.parts) === JSON.stringify(character.unipotent));
    if (row === undefined || !trialityCharacterIdentifier(character.name)) {
      throw new RangeError(
        'Select a split A2 partition [3], [2,1] or [1,1,1] and a formal character name',
      );
    }
    const combination = Object.freeze(
      domain.returns.map((entry) =>
        Object.freeze({
          torus: entry.torus,
          cycleType: entry.cycleType,
          coefficient: new Rational(
            symmetricCharacter(row.parts, entry.cycleType),
            partitionCentralizer(entry.cycleType),
          ),
        }),
      ),
    );
    let degreeNumerator = LaurentPolynomial.of(0);
    const contributions: TrialitySplitA2Contribution[] = [];
    const grouped = new Map<
      string,
      { numerator: LaurentPolynomial; theta: TrialitySplitA2CharacterTerm['theta'] }
    >();
    for (const [i, c] of combination.entries()) {
      const multiplier = c.coefficient.numerator * (6n / c.coefficient.denominator);
      degreeNumerator = degreeNumerator.add(domain.returns[i].rawDegree.mul(multiplier));
      if (multiplier === 0n) {
        continue;
      }
      for (const transport of trialityClassContributions(c.torus, data)) {
        const point = trialityWeightValue(domain.weight, transport.point);
        const theta = thetaExpression([point.expression]);
        const numerator = transport.coefficient.mul(multiplier);
        contributions.push(
          Object.freeze({
            torus: c.torus,
            transport,
            coefficient: new RationalLaurentPolynomial(numerator, 6),
            theta,
          }),
        );
        const key = expressionKey(point.expression),
          prior = grouped.get(key);
        let combined = numerator;
        if (prior !== undefined) {
          combined = prior.numerator.add(numerator);
        }
        grouped.set(key, { numerator: combined, theta });
      }
    }
    this.coset = input;
    this.character = Object.freeze({ name: character.name, unipotent: row.parts });
    this.parameter = data.parameter;
    this.publishedCharacter = Object.freeze([4, row.index]);
    this.degree = degreeNumerator.divExact(6);
    this.characterWeight = domain.weight;
    this.dualPointNumerator = domain.dualPointNumerator;
    this.dualCentralizerRoots = domain.dualCentralizerRoots;
    this.characterCoordinates = Object.freeze([
      Object.freeze({ name: character.name, degree: 3 as const, modulus: domain.modulus }),
    ]);
    this.characterConditions = Object.freeze([
      Object.freeze({ kind: 'nonzero' as const, coordinate: 0 as const, modulus: domain.modulus }),
    ]);
    this.combination = combination;
    this.contributions = Object.freeze(contributions);
    this.terms = Object.freeze(
      [...grouped.values()]
        .filter((x) => !x.numerator.isZero)
        .map((x) =>
          Object.freeze({
            coefficient: new RationalLaurentPolynomial(x.numerator, 6),
            theta: x.theta,
          }),
        ),
    );
    this.#data = data;
    Object.freeze(this);
  }

  /** Class existence is independent of the nonzero character residue, a torus miss or cancellation. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.#data.conditions;
  }

  /** Specialize after checking the class and k!=0 modulo Phi3(q); identify row labels k and -k.
   * @throws RangeError for an unavailable class, a zero residue or an incorrectly shaped character. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialitySplitA2Character {
    const { q: fieldSize, values } = validatedEigenvalues(
      this.#data.coordinates,
      this.conditions,
      options,
    );
    if (options.character?.length !== 1) {
      throw new RangeError('The split A2 series needs one Phi3 character exponent');
    }
    const k = integer(options.character[0]);
    if (k % this.characterCoordinates[0].modulus.evaluate(fieldSize).toBigInt() === 0n) {
      throw new RangeError('The split A2 series requires a nonzero residue modulo Phi3(q)');
    }
    const evaluated = specializeExpressionTerms(
      fieldSize,
      values,
      symbolicConstant(1).expression,
      1,
      this.terms.map((t) => ({ coefficient: t.coefficient.numerator, theta: t.theta })),
      [k],
    );
    let value = CyclotomicNumber.of(0);
    const terms = evaluated.terms.map((term, i) => {
      const coefficient = new Rational(term.coefficient, this.terms[i].coefficient.denominator);
      const contribution = term.theta.mul(coefficient);
      value = value.add(contribution);
      return Object.freeze({ coefficient, theta: term.theta, contribution });
    });
    return Object.freeze({ fieldSize, value, terms: Object.freeze(terms) });
  }
}

/** Evaluate an ordered [4,*] row using its common Phi3 character and three type-A return tori.
 * @throws RangeError outside the certified triality class and dual split-A2 domains. */
export function trialitySplitA2CharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialitySplitA2Character,
  parameter: Parameter,
): TrialitySplitA2CharacterExpression<Parameter> {
  return new TrialitySplitA2CharacterExpression(input, character, parameter);
}
