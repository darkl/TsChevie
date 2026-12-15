import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { nonuniformPart, nonuniformPositions } from './CharacteristicTwoLocalization.js';
import type { EvenTorusCycle } from '../../irreducible/even-symplectic/EvenMixedPositions.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { rationalValue } from '../../irreducible/even-symplectic/EvenPolynomials.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import {
  elementRecord,
  elementPower,
  expressionKey,
  thetaExpression,
} from '../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../../symbolic/ExpressionTypes.js';
import {
  characterExponents,
  characterTermPhase,
} from '../../irreducible/even-symplectic/EvenCharacterSpecialization.js';
import {
  orthogonalCharacterDomain,
  normalizedOrthogonalCharacter,
  orthogonalCharacterDegree,
  orthogonalCharacterCoordinates,
} from '../../irreducible/orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalCoreExpansion } from '../../irreducible/orthogonal/OrthogonalCoreExpansion.js';
import {
  orthogonalCharacterWord,
  orthogonalInductionSign,
} from '../../irreducible/orthogonal/OrthogonalCharacterTori.js';
import { orthogonalDeterminantArgument } from '../../irreducible/orthogonal/OrthogonalCharacterArguments.js';
import {
  evenCharacterExpansions,
  evenCharacterArguments,
} from '../../irreducible/even-symplectic/EvenCharacterExpansion.js';
import type {
  OrthogonalCharacterExpressionData,
  SpecializedOrthogonalCharacterExpression,
  OrthogonalCharacterTerm,
} from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import {
  characteristicTwoClassData,
  characteristicTwoOrthogonalData,
} from './CharacteristicTwoExpressions.js';
import type {
  EvenOrthogonalCharacteristicTwoCharacter,
  EvenOrthogonalCharacteristicTwoParameter,
} from './CharacteristicTwoTypes.js';
/**
 * Ordinary characteristic-two SO values on connected Jordan classes in both Witt forms.
 * Nonuniform terms use actual D-symbol restriction and the local unipotent column.
 */
export class CharacteristicTwoOrthogonalCharacterExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: EvenOrthogonalCharacteristicTwoCharacter;
  readonly parameter: EvenOrthogonalCharacteristicTwoParameter;
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: OrthogonalCharacterExpressionData['characterCoordinates'];
  readonly characterConditions: OrthogonalCharacterExpressionData['characterConditions'];
  readonly conditions: OrthogonalCharacterExpressionData['conditions'];
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #data: ReturnType<typeof characteristicTwoClassData>;
  /** Retain the vector lattice and all rational connected labels.
   * @throws RangeError for invalid data, an unavailable local unipotent table or a term-budget overflow. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: EvenOrthogonalCharacteristicTwoCharacter,
    parameter: EvenOrthogonalCharacteristicTwoParameter,
    maximumTerms: number = 100000,
  ) {
    if (
      character.characteristic !== 2 ||
      ['negative', 'negativePlane', 'constituent', 'spinorTwist'].some((k) => k in character)
    ) {
      throw new RangeError('Select characteristic-two positive-core SO character labels');
    }
    const budget = enumerationBudget(maximumTerms, 'maximumTerms'),
      domain = orthogonalCharacterDomain(input, parameter);
    const normalized = normalizedOrthogonalCharacter(character, domain);
    this.group = domain.group;
    if (domain.coset !== undefined) {
      this.coset = domain.coset;
    }
    this.#data = characteristicTwoClassData(input, parameter);
    this.parameter = this.#data.parameter;
    this.character = Object.freeze({ ...normalized, characteristic: 2 });
    this.degree = orthogonalCharacterDegree(normalized, domain);
    const coordinates = orthogonalCharacterCoordinates(normalized);
    this.characterCoordinates = coordinates.coordinates;
    this.characterConditions = coordinates.conditions;
    this.conditions = this.#data.conditions;
    const fixed = this.#data.block;
    if (
      normalized.factors.length === 0 &&
      normalized.residual !== undefined &&
      this.parameter.cycles.length === 0 &&
      fixed !== undefined &&
      fixed.info.rank === domain.rank
    ) {
      const U = unipotentClasses(input, 2),
        V = unipotentValues(U);
      let label = fixed.info.unipotentLabel;
      if (normalized.orientation === 'odd' && fixed.info.orthogonalLabels.length === 2) {
        label = fixed.info.orthogonalLabels.find((x) => x !== label)!;
      }
      const column = U.rationalClassNames.indexOf(label);
      if (column < 0) {
        throw new RangeError('Missing native connected unipotent class label');
      }
      const value = V.scalar[normalized.residual.characterIndex][column];
      this.terms = Object.freeze(
        [{ coefficient: value, theta: thetaExpression([]) }]
          .filter((t) => !t.coefficient.isZero)
          .map((t) => Object.freeze(t)),
      );
      Object.freeze(this);
      return;
    }
    const core = orthogonalCoreExpansion(domain, normalized, budget, true);
    const residual = normalized.residual;
    const correction = residual && nonuniformPart(residual);
    const free = evenCharacterExpansions(normalized.factors, budget);
    if (core.length * free.length > budget) {
      throw new RangeError('SO character expansion exceeds maximumTerms');
    }
    const sign = orthogonalInductionSign(domain, normalized.factors, normalized.residual);
    const sums = new Map<
      string,
      {
        argument: readonly EigenvalueExpression[];
        coefficient: RationalLaurentPolynomial;
      }
    >();
    let terms = 0;
    const addPoint = (
      cycles: readonly EvenTorusCycle[],
      point: readonly SymbolicElement[],
      value: ValuePolynomial,
      weight: Rational,
    ): void => {
      if (++terms > budget) {
        throw new RangeError('SO character contributions exceed maximumTerms');
      }
      const argument = evenCharacterArguments(
        normalized.factors,
        cycles,
        point,
        symbolicConstant(1),
        false,
      ).map((x) => orthogonalDeterminantArgument(x, this.#data.elements));
      const key = JSON.stringify(argument.map(expressionKey));
      const previous = sums.get(key);
      const coefficient = rationalValue(
        polynomialCombination([
          [value, weight.mul(sign)],
          [previous?.coefficient ?? ZERO, 1],
        ]),
      );
      sums.set(key, { argument, coefficient });
    };
    for (const c of core) {
      for (const f of free) {
        const cycles = [...c.cycles, ...f.cycles],
          weight = c.coefficient.mul(f.coefficient);
        let orientation = normalized.orientation ?? 'even';
        if (c.reverseOrthogonalFrame) {
          if (orientation === 'even') {
            orientation = 'odd';
          } else {
            orientation = 'even';
          }
        }
        const word = orthogonalCharacterWord(domain, cycles, orientation);
        const data = characteristicTwoOrthogonalData(input, word, this.parameter, budget);
        for (const t of data.terms) {
          const point = t.theta.argument.map((argument, i) => {
            let value = elementRecord(
              argument,
              cycles[i].length * (1 + Number(cycles[i].sign === -1)),
              data.elements,
            );
            if (orientation === 'odd' && i === 0) {
              value = elementPower(value, -1);
            }
            return value;
          });
          addPoint(cycles, point, t.coefficient, weight);
        }
      }
    }
    if (residual && correction?.size) {
      for (const f of free) {
        for (const t of nonuniformPositions(
          this.#data,
          residual.rank,
          correction,
          f.cycles,
          budget,
        )) {
          addPoint(f.cycles, t.point, t.coefficient, f.coefficient);
        }
      }
    }
    this.terms = Object.freeze(
      [...sums.values()]
        .filter((t) => !t.coefficient.isZero)
        .map((t) =>
          Object.freeze({ coefficient: t.coefficient, theta: thetaExpression(t.argument) }),
        ),
    );
    Object.freeze(this);
  }
  /** Check the even field, rational class conditions and character orbit before exact evaluation.
   * @throws RangeError for an incompatible field, eigenvalues or determinant exponent. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    const { q, values } = validatedEigenvalues(this.#data.elements, this.conditions, options),
      exponents = characterExponents(this, q, options);
    let value = CyclotomicNumber.of(0);
    const terms = this.terms.map((t) => {
      const theta = characterTermPhase(t, q, values, exponents),
        coefficient = Rational.of(t.coefficient.evaluate(q)),
        contribution = theta.mul(coefficient);
      value = value.add(contribution);
      return Object.freeze({ theta, coefficient, contribution });
    });
    return Object.freeze({
      fieldSize: q,
      degree: this.degree.evaluate(q).toBigInt(),
      terms: Object.freeze(terms),
      value,
    });
  }
}
