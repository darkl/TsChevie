import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational, integer } from '../../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import { trialityCharacterIdentifier } from '../TrialityInput.js';
import type { TrialityA1SeriesDomain } from './TrialityA1SeriesDomain.js';
import { trialityCyclicSeriesTerms, trialitySeriesDegree } from '../series/TrialitySeriesTerms.js';
import { trialityCyclicSeriesValue } from '../series/TrialitySeriesSpecialization.js';
import { trialityClassInput } from '../classes/TrialityClassInput.js';
import type { TrialityClassData, TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import type {
  SpecializedTrialitySplitA1Character,
  TrialitySplitA1Character,
  TrialitySplitA1CharacterCondition,
  TrialityA1CharacterCoordinate,
  TrialityA1CharacterCondition,
  TrialitySplitA1CharacterTerm,
  TrialitySplitA1Combination,
  TrialitySplitA1Contribution,
} from './TrialityA1SeriesTypes.js';

/** Shared exact two-torus reconstruction for cyclic-center A1 series.
 * Each domain certifies its derived return field and the caller's original lattice/Frobenius.
 * The class adapter keeps native rational labels, availability and unsupported providers explicit. */
export class TrialityA1CharacterExpression<
  Parameter extends TrialityOrdinaryClass,
  Family extends 3 | 5 | 7 | 10,
  Degree extends 1 | 2 | 3 | 6,
  Condition extends TrialityA1CharacterCondition = TrialitySplitA1CharacterCondition,
> {
  readonly coset: RootDatumCoset;
  readonly character: TrialitySplitA1Character;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [Family, 0 | 1];
  readonly degree: LaurentPolynomial;
  /** Primitive original-X character of the Levi's center, retained on both return tori. */
  readonly characterWeight: readonly number[];
  readonly dualLeviRoots: readonly number[];
  readonly characterCoordinates: readonly TrialityA1CharacterCoordinate<Degree>[];
  readonly characterConditions: readonly Condition[];
  readonly combination: readonly TrialitySplitA1Combination[];
  readonly contributions: readonly TrialitySplitA1Contribution[];
  readonly terms: readonly TrialitySplitA1CharacterTerm[];
  readonly #data: TrialityClassData<Parameter>;

  /** Build the exact q-symbolic formula on an owned certified Jordan class.
   * @throws RangeError for an unsupported row, class owner or integral root frame. */
  constructor(
    input: RootDatumCoset,
    character: TrialitySplitA1Character,
    parameter: Parameter,
    domain: TrialityA1SeriesDomain,
    family: Family,
    coordinateDegree: Degree,
    characterConditions: readonly Condition[],
  ) {
    const data = trialityClassInput(input, parameter);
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
    let numerators = [domain.centerSign, domain.centerSign];
    if (row === 1) {
      numerators = [1, -1];
    }
    const combination = Object.freeze(
      domain.tori.map((torus, i) =>
        Object.freeze({
          torus,
          coefficient: new Rational(numerators[i], 2),
        }),
      ),
    );
    const evaluated = trialityCyclicSeriesTerms(data, combination, domain.weight, 2n);
    this.coset = input;
    this.character = Object.freeze({ ...character });
    this.parameter = data.parameter;
    this.publishedCharacter = Object.freeze([family, row]);
    this.degree = trialitySeriesDegree(domain.degrees, combination, 2n);
    this.characterWeight = domain.weight;
    this.dualLeviRoots = domain.dualLeviRoots;
    this.characterCoordinates = Object.freeze([
      Object.freeze({ name: character.name, degree: coordinateDegree, modulus: domain.modulus }),
    ]);
    this.characterConditions = Object.freeze(characterConditions.map((c) => Object.freeze(c)));
    this.combination = combination;
    this.contributions = evaluated.contributions;
    this.terms = evaluated.terms;
    this.#data = data;
    Object.freeze(this);
  }

  /** Class existence is independent of the character coordinate and its excluded residues. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.#data.conditions;
  }

  /** Exact value after validating class availability and every typed character exclusion.
   * k and -k label the same row in these cyclic-center families.
   * @throws RangeError for an unavailable class or an excluded/incorrectly shaped character. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialitySplitA1Character {
    const { q: fieldSize, values } = validatedEigenvalues(
      this.#data.coordinates,
      this.conditions,
      options,
    );
    if (options.character?.length !== 1) {
      throw new RangeError('The A1 series needs one cyclic character exponent');
    }
    const k = integer(options.character[0]);
    for (const condition of this.characterConditions) {
      if (condition.kind === 'not-divisible') {
        if (k % condition.divisor.evaluate(fieldSize).toBigInt() === 0n) {
          throw new RangeError(
            'This A1 series excludes character residues divisible by ' +
              String(condition.divisor).replaceAll(' ', ''),
          );
        }
      } else if ((2n * k) % condition.modulus.evaluate(fieldSize).toBigInt() === 0n) {
        throw new RangeError('This A1 series excludes self-inverse character residues');
      }
    }
    return trialityCyclicSeriesValue(fieldSize, values, this.terms, k);
  }
}
