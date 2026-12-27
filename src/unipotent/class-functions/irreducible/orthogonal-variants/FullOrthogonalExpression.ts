import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { EvenOrthogonalFullParameter } from '../../catalogs/outer-orthogonal/FullClassTypes.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { specializeOrthogonalCharacter } from '../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { CharacteristicTwoOrthogonalCharacterExpression } from '../orthogonal/CharacteristicTwoCharacters.js';
import type { OrthogonalExtension } from '../full-orthogonal/OuterTypes.js';
import {
  orthogonalSimilitudeSources,
  orthogonalSourceTerms,
} from './OrthogonalSimilitudeSource.js';

import type {
  EvenOrthogonalSimilitudeCharacter,
  EvenOrthogonalSimilitudeIsometryClass,
} from './OrthogonalSimilitudeTypes.js';

/** Combine a graph pair on SO or take the signed outer trace in the same frame. */
export function fullIsometrySum(
  input: RootDatum | RootDatumCoset,
  character: EvenOrthogonalSimilitudeCharacter['orthogonal'],
  parameter: EvenOrthogonalSimilitudeIsometryClass,
  extension: OrthogonalExtension,
  maximumTerms: number = 100_000,
) {
  const sources = orthogonalSimilitudeSources(
    { kind: 'go', specialOrthogonal: input },
    { orthogonal: character, extension },
    parameter,
    maximumTerms,
  );
  const source = sources[0];
  const { characterCoordinates, characterConditions, conditions } = source;
  const sum = {
    character: source.character,
    characterCoordinates,
    characterConditions,
    conditions,
    degree: polynomialCombination(sources.map((s) => [s.degree, 1])),
    terms: orthogonalSourceTerms(sources, maximumTerms),
  };
  return {
    ...sum,
    source,
    specialize(options: DeligneLusztigExpressionSpecialization) {
      return specializeOrthogonalCharacter(
        sum,
        source.parameter.cycles.map((c) => c.element),
        options,
      );
    },
  };
}

/** Ordinary O character on a marked class of either component at even q.
 * The same expression gives the PGO value at its unique isometry representative. */
export class EvenOrthogonalFullCharacterExpression {
  /** Underlying vector frame, also for a class of the adjoint quotient. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: EvenOrthogonalCharacteristicTwoCharacter;
  readonly extension: OrthogonalExtension;
  readonly parameter: EvenOrthogonalFullParameter;
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly OrthogonalCharacterTerm[];

  /** Evaluate an invariant row with an ordered extension, or induce a graph pair.
   * @param input The SO vector datum in the chosen Witt form.
   * @param extension The same sign or induction choice applies to both components.
   * @throws RangeError for incompatible class or character data.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: EvenOrthogonalCharacteristicTwoCharacter,
    parameter: EvenOrthogonalFullParameter,
    extension: OrthogonalExtension,
    maximumTerms: number = 100_000,
  ) {
    const sum = fullIsometrySum(input, character, parameter, extension, maximumTerms);
    const { source } = sum;
    this.group = source.group;
    if (source.coset !== undefined) {
      this.coset = source.coset;
    }
    this.character = Object.freeze({ ...source.character, characteristic: 2 as const });
    this.extension = extension;
    if (source instanceof CharacteristicTwoOrthogonalCharacterExpression) {
      this.parameter = source.parameter;
    } else if (source.parameter.kind === 'even-field') {
      this.parameter = source.parameter;
    } else {
      throw new RangeError('Select a characteristic-two orthogonal class');
    }
    this.degree = sum.degree;
    this.characterCoordinates = source.characterCoordinates;
    this.characterConditions = source.characterConditions;
    this.conditions = source.conditions;
    this.terms = sum.terms;
    Object.freeze(this);
  }

  /** Validate the class and the dual orbits before evaluating the formal determinant factors. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalCharacter(
      this,
      this.parameter.cycles.map((c) => c.element),
      options,
    );
  }
}
