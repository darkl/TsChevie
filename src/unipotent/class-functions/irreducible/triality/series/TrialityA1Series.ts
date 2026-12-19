import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational, integer } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import { specializeExpressionTerms } from '../../../symbolic/EigenvalueSpecialization.js';
import { expressionKey, thetaExpression } from '../../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from '../TrialityJordanClass.js';
import { trialityWeightValue, trialityCharacterIdentifier } from '../TrialityInput.js';
import { trialityJordanContributions } from '../TrialityJordanContributions.js';
import type { TrialitySuppliedJordanClass } from '../TrialityToralTypes.js';
import { trialityA1SeriesDomain } from './TrialityA1SeriesDomain.js';
import type {
  SpecializedTrialitySplitA1Character,
  TrialitySplitA1Character,
  TrialitySplitA1CharacterCondition,
  TrialitySplitA1CharacterCoordinate,
  TrialitySplitA1CharacterTerm,
  TrialitySplitA1Combination,
  TrialitySplitA1Contribution,
} from './TrialityA1SeriesTypes.js';

/**
 * The two ordinary rows [3,0]/[3,1], with dual derived centralizer SL2(q^3).
 * Harish–Chandra transitivity gives (R_split+R_nonsplit)/2 for its trivial row,
 * and (R_split-R_nonsplit)/2 for its Steinberg row. Both use the same integral
 * split-center weight. The domain 2k!=0 modulo q-1 is checked separately from
 * the supplied rational class. See Deriziotis–Michler, Theorem 4.3 and Table 4.4.
 */
export class TrialitySplitA1CharacterExpression<
  Parameter extends TrialitySuppliedJordanClass = TrialityJordanClass,
> {
  readonly coset: RootDatumCoset;
  readonly character: TrialitySplitA1Character;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [3, 0 | 1];
  readonly degree: LaurentPolynomial;
  /** Primitive original-X character of the Levi's split center, fixed on both return tori. */
  readonly characterWeight: readonly number[];
  readonly dualLeviRoots: readonly number[];
  readonly characterCoordinates: readonly TrialitySplitA1CharacterCoordinate[];
  readonly characterConditions: readonly TrialitySplitA1CharacterCondition[];
  readonly combination: readonly TrialitySplitA1Combination[];
  readonly contributions: readonly TrialitySplitA1Contribution[];
  readonly terms: readonly TrialitySplitA1CharacterTerm[];

  /** Build the exact q-symbolic formula on an owned certified Jordan class.
   * @throws RangeError for an unsupported row, class owner or integral root frame. */
  constructor(input: RootDatumCoset, character: TrialitySplitA1Character, parameter: Parameter) {
    const domain = trialityA1SeriesDomain(input);
    if (
      !(parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass) ||
      parameter.coset !== input
    ) {
      throw new RangeError('Select a Jordan class of this exact triality owner');
    }
    if (
      !trialityCharacterIdentifier(character.name) ||
      (character.unipotent !== 'trivial' && character.unipotent !== 'steinberg')
    ) {
      throw new RangeError('Select the trivial or Steinberg dual row and a formal character name');
    }
    let row: 0 | 1 = 0;
    if (character.unipotent === 'steinberg') {
      row = 1;
    }
    const combination = Object.freeze(
      domain.tori.map((torus, i) =>
        Object.freeze({
          torus,
          coefficient: new Rational(row === 0 || i === 0 ? 1 : -1, 2),
        }),
      ),
    );
    const contributions: TrialitySplitA1Contribution[] = [];
    const grouped = new Map<
      string,
      { numerator: LaurentPolynomial; theta: TrialitySplitA1CharacterTerm['theta'] }
    >();
    for (const c of combination) {
      for (const transport of trialityJordanContributions(c.torus, parameter)) {
        const point = trialityWeightValue(domain.weight, transport.point);
        const theta = thetaExpression([point.expression]);
        const numerator = transport.coefficient.mul(c.coefficient.numerator);
        contributions.push(
          Object.freeze({
            torus: c.torus,
            transport,
            coefficient: new RationalLaurentPolynomial(numerator, 2),
            theta,
          }),
        );
        const key = expressionKey(point.expression);
        const prior = grouped.get(key);
        let combined = numerator;
        if (prior !== undefined) {
          combined = prior.numerator.add(numerator);
        }
        grouped.set(key, { numerator: combined, theta });
      }
    }
    this.coset = input;
    this.character = Object.freeze({ ...character });
    this.parameter = parameter;
    this.publishedCharacter = Object.freeze([3, row]);
    let degree = domain.degrees[0].add(domain.degrees[1]);
    if (row === 1) {
      degree = domain.degrees[0].sub(domain.degrees[1]);
    }
    this.degree = degree.divExact(2);
    this.characterWeight = domain.weight;
    this.dualLeviRoots = domain.dualLeviRoots;
    this.characterCoordinates = Object.freeze([
      Object.freeze({ name: character.name, degree: 1 as const, modulus: q.sub(1) }),
    ]);
    this.characterConditions = Object.freeze([
      Object.freeze({
        kind: 'not-self-inverse' as const,
        coordinate: 0 as const,
        modulus: q.sub(1),
      }),
    ]);
    this.combination = combination;
    this.contributions = Object.freeze(contributions);
    this.terms = Object.freeze(
      [...grouped.values()]
        .filter((g) => !g.numerator.isZero)
        .map((g) =>
          Object.freeze({
            coefficient: new RationalLaurentPolynomial(g.numerator, 2),
            theta: g.theta,
          }),
        ),
    );
    Object.freeze(this);
  }

  /** Class existence is independent of the character coordinate and its excluded residues. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.parameter.conditions;
  }

  /** Exact value after validating the class and 2k!=0 modulo q-1. k and -k label the same row.
   * @throws RangeError for an unavailable class or a self-inverse/incorrectly shaped character. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialitySplitA1Character {
    const { q: fieldSize, values } = validatedEigenvalues(
      this.parameter.coordinates,
      this.conditions,
      options,
    );
    if (options.character?.length !== 1) {
      throw new RangeError('The split A1 series needs one base-field character exponent');
    }
    const k = integer(options.character[0]);
    if ((2n * k) % (fieldSize - 1n) === 0n) {
      throw new RangeError('This split A1 series excludes self-inverse character residues');
    }
    const numerators = this.terms.map((t) => ({
      coefficient: t.coefficient.numerator,
      theta: t.theta,
    }));
    const evaluated = specializeExpressionTerms(
      fieldSize,
      values,
      symbolicConstant(1).expression,
      1,
      numerators,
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

/** Evaluate either [3,*] ordinary row from its two exact Deligne–Lusztig summands, with q formal.
 * @throws RangeError outside the certified supplied-class or split-center series domain. */
export function trialitySplitA1CharacterExpression<Parameter extends TrialitySuppliedJordanClass>(
  input: RootDatumCoset,
  character: TrialitySplitA1Character,
  parameter: Parameter,
): TrialitySplitA1CharacterExpression<Parameter> {
  return new TrialitySplitA1CharacterExpression(input, character, parameter);
}
