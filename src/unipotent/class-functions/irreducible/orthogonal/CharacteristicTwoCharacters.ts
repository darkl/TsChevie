import { signedBlockMatches } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  characteristicTwoBlock,
  characteristicTwoColumn,
} from '../../symbolic/orthogonal/CharacteristicTwoBlocks.js';
import { nonuniformPart, nonuniformPositions } from './CharacteristicTwoLocalization.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { elementPower, thetaExpression } from '../../symbolic/SymbolicElementArithmetic.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import {
  OrthogonalCharacterTerms,
  specializeOrthogonalCharacter,
} from './OrthogonalCharacterTerms.js';
import {
  orthogonalCharacterDomain,
  normalizedOrthogonalCharacter,
  orthogonalCharacterDegree,
  orthogonalCharacterCoordinates,
} from './OrthogonalCharacterDomain.js';
import { orthogonalCoreExpansion } from './OrthogonalCoreExpansion.js';
import {
  orthogonalCharacterCycles,
  orthogonalTorusOrientation,
  orthogonalInductionSign,
  reverseUnitaryFrame,
} from './OrthogonalCharacterTori.js';
import { orthogonalCharacterArguments } from './OrthogonalCharacterArguments.js';
import { evenCharacterExpansions } from '../even-symplectic/EvenCharacterExpansion.js';
import type {
  OrthogonalCharacterExpressionData,
  SpecializedOrthogonalCharacterExpression,
  OrthogonalCharacterTerm,
} from './OrthogonalCharacterTypes.js';
import { characteristicTwoClassData } from '../../symbolic/orthogonal/CharacteristicTwoExpressions.js';
import type {
  EvenOrthogonalCharacteristicTwoCharacter,
  EvenOrthogonalCharacteristicTwoParameter,
} from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';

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
  /** Class and field conditions, independent of the dual character restrictions. */
  readonly conditions: OrthogonalCharacterExpressionData['conditions'];
  /** Combined Green coefficients indexed by the formal determinant arguments. */
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /**
   * Retain the vector lattice, the connected unipotent label and the SO orientation.
   * @param input Split or nonsplit even-dimensional vector group.
   * @param character Dual primaries with an optional positive fixed-space row.
   * @param parameter A marked connected class from the characteristic-two catalog.
   * @param maximumTerms Bound on the expansion and its contributions, default 100,000.
   * @throws RangeError for incompatible labels or a term-budget overflow.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: EvenOrthogonalCharacteristicTwoCharacter,
    parameter: EvenOrthogonalCharacteristicTwoParameter,
    maximumTerms: number = 100_000,
  ) {
    if (
      character.characteristic !== 2 ||
      ['negative', 'negativePlane', 'constituent', 'spinorTwist'].some((k) => k in character)
    ) {
      throw new RangeError('Select characteristic-two positive-core SO character labels');
    }
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const domain = orthogonalCharacterDomain(input, parameter);
    const normalized = normalizedOrthogonalCharacter(character, domain);
    this.group = domain.group;
    if (domain.coset !== undefined) {
      this.coset = domain.coset;
    }
    const data = characteristicTwoClassData(parameter, domain.rank, domain.form);
    this.#elements = data.elements;
    this.parameter = data.parameter;
    this.character = Object.freeze({ ...normalized, characteristic: 2 });
    this.degree = orthogonalCharacterDegree(normalized, domain);
    const coordinates = orthogonalCharacterCoordinates(normalized);
    this.characterCoordinates = coordinates.coordinates;
    this.characterConditions = coordinates.conditions;
    this.conditions = data.conditions;
    const fixed = data.block;
    if (
      normalized.factors.length === 0 &&
      normalized.residual !== undefined &&
      this.parameter.cycles.length === 0 &&
      fixed !== undefined &&
      fixed.info.rank === domain.rank
    ) {
      let selected = fixed;
      if (normalized.orientation === 'odd' && fixed.info.orthogonalLabels.length === 2) {
        const label = fixed.info.orthogonalLabels.find((x) => x !== fixed.info.unipotentLabel)!;
        selected = characteristicTwoBlock(fixed.info.rank, fixed.info.form, label);
      }
      let value;
      if (fixed.identity) {
        value = this.degree;
      } else {
        value = characteristicTwoColumn(selected)[normalized.residual.characterIndex];
      }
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
    const sums = new OrthogonalCharacterTerms();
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
      const argument = orthogonalCharacterArguments(
        normalized.factors,
        cycles,
        point,
        data.elements,
      );
      sums.add(argument, value, weight.mul(sign));
    };
    for (const c of core) {
      for (const f of free) {
        const cycles = [...c.cycles, ...f.cycles];
        const weight = c.coefficient.mul(f.coefficient);
        const orientation = orthogonalTorusOrientation(
          normalized.orientation,
          (c.reverseOrthogonalFrame === true) !== reverseUnitaryFrame(normalized.factors, f.cycles),
        );
        const target = orthogonalCharacterCycles(domain, cycles, orientation);
        for (const t of signedBlockMatches(
          data.matching,
          target,
          budget,
          this.parameter.orientation,
        )) {
          const point = t.point.map((value, i) =>
            orientation === 'odd' && i === 0 ? elementPower(value, -1) : value,
          );
          addPoint(cycles, point, t.coefficient, weight);
        }
      }
    }
    if (residual && correction?.size) {
      for (const f of free) {
        for (const t of nonuniformPositions(data, residual.rank, correction, f.cycles, budget)) {
          addPoint(f.cycles, t.point, t.coefficient, f.coefficient);
        }
      }
    }
    this.terms = sums.finish();
    Object.freeze(this);
  }

  /**
   * Check the even field, rational class conditions and character orbit before exact evaluation.
   * @throws RangeError for an incompatible field, eigenvalues or determinant exponent.
   */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalCharacter(this, this.#elements, options);
  }
}
