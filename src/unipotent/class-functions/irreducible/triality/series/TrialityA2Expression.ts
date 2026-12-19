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
import type { TrialityA2SeriesDomain } from './TrialityA2SeriesDomain.js';
import { UnitaryCharacterProvider } from '../../../../type-a/UnitaryCharacters.js';
import type {
  SpecializedTrialitySplitA2Character,
  TrialitySplitA2Character,
  TrialitySplitA2CharacterCondition,
  TrialityA2CharacterCoordinate,
  TrialitySplitA2CharacterTerm,
  TrialitySplitA2Combination,
  TrialitySplitA2Contribution,
} from './TrialityA2SeriesTypes.js';

const rows = [
  { parts: Object.freeze([3] as const), index: 0 },
  { parts: Object.freeze([2, 1] as const), index: 1 },
  { parts: Object.freeze([1, 1, 1] as const), index: 2 },
] as const;

/** Shared original-lattice A2 character transform, retaining supplied rational class labels.
 * Split and unitary facades supply their certified tori and literal published-family/field metadata.
 * The unitary singleton Fourier and preferred-extension factors are read from the type-A provider. */
export class TrialityA2CharacterExpression<
  Parameter extends TrialityOrdinaryClass,
  Family extends 4 | 9,
  Degree extends 3 | 6,
> {
  readonly coset: RootDatumCoset;
  readonly character: TrialitySplitA2Character;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [Family, 0 | 1 | 2];
  readonly degree: LaurentPolynomial;
  /** Common cyclic character, in the caller's original integral X basis. */
  readonly characterWeight: readonly number[];
  /** The dual point is lambda(q)/N(q) modulo X; its zero coroots define the prescribed A2 factor. */
  readonly dualPointNumerator: readonly LaurentPolynomial[];
  readonly dualCentralizerRoots: readonly number[];
  readonly characterCoordinates: readonly TrialityA2CharacterCoordinate<Degree>[];
  readonly characterConditions: readonly TrialitySplitA2CharacterCondition[];
  readonly combination: readonly TrialitySplitA2Combination[];
  readonly contributions: readonly TrialitySplitA2Contribution[];
  readonly terms: readonly TrialitySplitA2CharacterTerm[];
  readonly #data: TrialityClassData<Parameter>;

  /** Build an ordered row on native unipotence, a regular torus point or a certified marked class.
   * @throws RangeError for an unsupported partition, class/owner, provider or lattice frame. */
  constructor(
    input: RootDatumCoset,
    character: TrialitySplitA2Character,
    parameter: Parameter,
    domain: TrialityA2SeriesDomain,
    family: Family,
    coordinateDegree: Degree,
  ) {
    const data = trialityClassInput(input, parameter);
    const row = rows.find((r) => JSON.stringify(r.parts) === JSON.stringify(character.unipotent));
    if (row === undefined || !trialityCharacterIdentifier(character.name)) {
      throw new RangeError(
        'Select an A2 partition [3], [2,1] or [1,1,1] and a formal character name',
      );
    }
    let normalization = 1n;
    if (domain.form === 'unitary') {
      const provider = new UnitaryCharacterProvider(domain.centralizer.W);
      const index = provider.characters.findIndex(
        (c) => JSON.stringify(c.parameter.parts) === JSON.stringify(row.parts),
      );
      const local = provider.characters[index];
      const singleton = provider.families.find(
        (f) => f.characterIndices.length === 1 && f.characterIndices[0] === index,
      );
      if (
        local === undefined ||
        singleton === undefined ||
        singleton.fourier.length !== 1 ||
        singleton.fourier[0].length !== 1
      ) {
        throw new RangeError(
          'The unitary A2 row needs its normalized singleton Fourier coefficient',
        );
      }
      let preferred = 1;
      if (local.a % 2 !== 0) {
        preferred = -1;
      }
      // Preferred Weyl extension (-1)^a, singleton Fourier (-1)^(a+A),
      // and epsilon_G*epsilon_C=-1 on the physical w*(-F) return tori.
      normalization = singleton.fourier[0][0].mul(-preferred).toBigInt();
    }
    const combination = Object.freeze(
      domain.returns.map((entry) =>
        Object.freeze({
          torus: entry.torus,
          cycleType: entry.cycleType,
          coefficient: new Rational(
            symmetricCharacter(row.parts, entry.cycleType) * normalization,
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
    this.publishedCharacter = Object.freeze([family, row.index]);
    this.degree = degreeNumerator.divExact(6);
    this.characterWeight = domain.weight;
    this.dualPointNumerator = domain.dualPointNumerator;
    this.dualCentralizerRoots = domain.dualCentralizerRoots;
    this.characterCoordinates = Object.freeze([
      Object.freeze({ name: character.name, degree: coordinateDegree, modulus: domain.modulus }),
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

  /** Specialize after checking the class and k!=0 modulo the cyclic character modulus; identify row labels k and -k.
   * @throws RangeError for an unavailable class, a zero residue or an incorrectly shaped character. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialitySplitA2Character {
    const { q: fieldSize, values } = validatedEigenvalues(
      this.#data.coordinates,
      this.conditions,
      options,
    );
    if (options.character?.length !== 1) {
      throw new RangeError('The A2 series needs one cyclic character exponent');
    }
    const k = integer(options.character[0]);
    if (k % this.characterCoordinates[0].modulus.evaluate(fieldSize).toBigInt() === 0n) {
      throw new RangeError(
        'The A2 series requires a nonzero residue modulo the cyclic character modulus',
      );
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
