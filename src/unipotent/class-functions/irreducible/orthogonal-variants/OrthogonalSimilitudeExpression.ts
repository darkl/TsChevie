import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import {
  elementRecord,
  expressionPower,
  immutableElement,
} from '../../symbolic/SymbolicElementArithmetic.js';
import { orthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import {
  OrthogonalCharacterTerms,
  specializeOrthogonalCharacter,
} from '../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import {
  orthogonalSimilitudeSources,
  orthogonalScalarDescent,
} from './OrthogonalSimilitudeSource.js';
import type {
  EvenOrthogonalSimilitudeCharacter,
  EvenOrthogonalSimilitudeInput,
  EvenOrthogonalSimilitudeParameter,
  EvenOrthogonalSimilitudeSource,
} from './OrthogonalSimilitudeTypes.js';

/** Normalize the rational scalar and its square relation for catalogs and character values. */
export function orthogonalScalarData(
  parameter: Pick<EvenOrthogonalSimilitudeParameter, 'multiplier' | 'scalarRoot'>,
  even: boolean,
): {
  readonly multiplier: SymbolicElement;
  readonly root: SymbolicElement;
  readonly condition: SymbolicClassCondition;
} {
  const multiplier = immutableElement(parameter.multiplier);
  if (multiplier.field.degree !== 1) {
    throw new RangeError('The multiplier must belong to the base field');
  }
  let root = parameter.scalarRoot;
  if (!root) {
    if (!even) {
      throw new RangeError(
        'Odd-q scalar transport requires a base-field square root of the multiplier',
      );
    }
    root = elementRecord({ kind: 'even-square-root', value: multiplier.expression }, 1, [
      multiplier,
    ]);
  }
  root = immutableElement(root);
  if (root.field.degree !== 1) {
    throw new RangeError('The scalar square root must belong to the base field');
  }
  const condition = Object.freeze({
    kind: 'equal' as const,
    left: expressionPower(root.expression, 2),
    right: multiplier.expression,
  });
  return { multiplier, root, condition };
}

/** Exact scalar transport from SO or O to the certified even-dimensional similitude domain. */
export class EvenOrthogonalSimilitudeCharacterExpression {
  /** Underlying SO vector datum, retaining the caller's root frame. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly input: EvenOrthogonalSimilitudeInput;
  readonly character: EvenOrthogonalSimilitudeCharacter;
  readonly parameter: EvenOrthogonalSimilitudeParameter;
  /** All multipliers in characteristic two, square multipliers in odd characteristic. */
  readonly multiplierDomain: 'all' | 'squares';
  /** Exact scalar c in g=c*h. At even q this is the unique square-root expression. */
  readonly scalarRoot: SymbolicElement;
  /** One source row or the two conjugate rows in an induced full O character. */
  readonly sources: readonly EvenOrthogonalSimilitudeSource[];
  /** Degree in the supported group, which is the square subgroup at odd q. */
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  /** Dual-orbit conditions and, at odd q, the scalar central-product condition. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /**
   * Construct a symbolic formula from normalized isometry data h=g/c.
   * Odd q requires a base-field square root and scalar-character compatibility at -I.
   * Full O labels retain their ordered extension or induced pair and all source trace guards.
   * @throws RangeError for an incompatible component, label, multiplier or scalar character.
   */
  constructor(
    input: EvenOrthogonalSimilitudeInput,
    character: EvenOrthogonalSimilitudeCharacter,
    parameter: EvenOrthogonalSimilitudeParameter,
    maximumTerms: number = 100_000,
  ) {
    const domain = orthogonalCharacterDomain(input.specialOrthogonal, { kind: 'even-orthogonal' });
    const even =
      'characteristic' in character.orthogonal && character.orthogonal.characteristic === 2;
    const { multiplier, root, condition } = orthogonalScalarData(parameter, even);
    const sources = orthogonalSimilitudeSources(
      input,
      character,
      parameter.orthogonal,
      maximumTerms,
    );
    const source = sources[0];
    const name = character.scalarCharacter;
    if (
      typeof name !== 'string' ||
      !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) ||
      source.characterCoordinates.some((c) => c.name === name)
    ) {
      throw new RangeError('The scalar character needs a distinct identifier');
    }
    this.group = source.group;
    if (source.coset) {
      this.coset = source.coset;
    }
    this.input = Object.freeze({ ...input });
    this.character = Object.freeze({ ...character, orthogonal: source.character });
    this.scalarRoot = root;
    const isometry = source.parameter;
    if (isometry.kind === 'odd-orthogonal') {
      throw new Error('The similitude source must have even dimension');
    }
    this.parameter = Object.freeze({ orthogonal: isometry, multiplier, scalarRoot: root });
    this.sources = Object.freeze(sources);
    this.multiplierDomain = 'squares';
    if (even) {
      this.multiplierDomain = 'all';
    }
    this.degree = polynomialCombination(sources.map((s) => [s.degree, 1]));
    this.characterCoordinates = Object.freeze([
      ...source.characterCoordinates,
      Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) }),
    ]);
    const conditions = [...source.characterConditions];
    if (!even) {
      conditions.push(orthogonalScalarDescent(source.character, domain.rank, domain.form));
    }
    this.characterConditions = Object.freeze(conditions);
    this.conditions = Object.freeze([...source.conditions, condition]);
    const terms = new OrthogonalCharacterTerms();
    let count = 0;
    for (const s of sources) {
      for (const t of s.terms) {
        if (++count > maximumTerms) {
          throw new RangeError('Orthogonal similitude expression exceeds maximumTerms');
        }
        terms.add(
          [...t.theta.argument, root.expression],
          t.coefficient,
          new Rational(1),
          t.quadraticMinusOne,
          t.orthogonalPhase,
        );
      }
    }
    this.terms = terms.finish();
    this.#elements = Object.freeze([
      multiplier,
      root,
      ...source.parameter.cycles.map((c) => c.element),
    ]);
    Object.freeze(this);
  }

  /** Validate the multiplier root, source class, dual orbits and central descent before evaluation.
   * @throws RangeError when any field, class or character condition fails. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalCharacter(
      { ...this, character: this.character.orthogonal },
      this.#elements,
      options,
    );
  }
}

/**
 * Evaluate GO/GSO scalar extensions on normalized rational classes in either Witt form.
 * All multipliers are supported at even q. At odd q this evaluates irreducibles of
 * the square-multiplier subgroup, with an explicit central-character condition.
 * @throws RangeError for unsupported source traces or invalid scalar and character data.
 */
export function evenOrthogonalSimilitudeCharacterExpression(
  input: EvenOrthogonalSimilitudeInput,
  character: EvenOrthogonalSimilitudeCharacter,
  parameter: EvenOrthogonalSimilitudeParameter,
  maximumTerms: number = 100_000,
): EvenOrthogonalSimilitudeCharacterExpression {
  return new EvenOrthogonalSimilitudeCharacterExpression(input, character, parameter, maximumTerms);
}
