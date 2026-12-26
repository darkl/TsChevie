import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import {
  expressionPower,
  expressionProduct,
  immutableElement,
} from '../../symbolic/SymbolicElementArithmetic.js';
import type { OrthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import { gsoCharacterData, type GSOCharacterData } from './GSOCharacterData.js';
import { OrthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import {
  OrthogonalCharacterTerms,
  specializeOrthogonalCharacter,
} from '../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterTerm,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalScalarDescent } from '../orthogonal-variants/OrthogonalSimilitudeSource.js';
import { gsoClassElements, nonsquareClass } from './GSOClass.js';
import { nonsquareTerms } from './GSONonsquareTerms.js';
import type { GSOCharacter, GSONonsquareClass, GSOSquareClass } from './GSOTypes.js';

/** Transport the scalar character to a square similitude for either determinant component.
 * Ordered O and SO terms use the same original fixed-space and spinor offsets. */
export function squareSimilitudeTerms(
  domain: OrthogonalCharacterDomain,
  character: GSOCharacter,
  mu: SymbolicElement,
  c: SymbolicElement,
  sources: readonly (readonly OrthogonalCharacterTerm[])[],
  budget: number,
): readonly OrthogonalCharacterTerm[] {
  const row = character.orthogonal;
  const descent = orthogonalScalarDescent(row, domain.rank, domain.form);
  const terms = new OrthogonalCharacterTerms();
  let count = 0;
  for (const source of sources) {
    for (const t of source) {
      if (++count > budget) {
        throw new RangeError('Orthogonal similitude values exceed maximumTerms');
      }
      const argument = t.theta.argument.map((x, i) =>
        expressionProduct([x, expressionPower(c.expression, descent.weights[i])]),
      );
      const powers = [...(t.orthogonalPhase ?? [])];
      if (descent.offset && !descent.offset.isZero) {
        powers.push(Object.freeze({ argument: c.expression, exponent: descent.offset }));
      }
      terms.add(
        [...argument, mu.expression],
        t.coefficient,
        new Rational(1),
        t.quadraticMinusOne,
        powers,
      );
    }
  }

  return terms.finish();
}

function squareValue(
  input: RootDatum | RootDatumCoset,
  domain: OrthogonalCharacterDomain,
  character: GSOCharacter,
  parameter: GSOSquareClass,
  budget: number,
) {
  const mu = immutableElement(parameter.multiplier);
  const c = immutableElement(parameter.scalarRoot);
  if (
    mu.field.degree !== 1 ||
    c.field.degree !== 1 ||
    parameter.orthogonal.kind !== 'even-orthogonal' ||
    ('characteristic' in parameter.orthogonal && parameter.orthogonal.characteristic === 2)
  ) {
    throw new RangeError('Square GSO data require a base-field scalar and an odd-q even SO class');
  }
  const row = character.orthogonal;
  const first = new OrthogonalCharacterExpression(input, row, parameter.orthogonal, budget);
  const orthogonal = first.parameter;
  if (orthogonal.kind !== 'even-orthogonal') {
    throw new Error('Expected an even SO class after scalar reduction');
  }
  const sources = [first.terms];
  if (character.extension === 'induced') {
    let constituent: '+' | '-' = '+';
    if (row.constituent === '+') {
      constituent = '-';
    }
    sources.push(
      new OrthogonalCharacterExpression(
        input,
        { ...row, constituent },
        parameter.orthogonal,
        budget,
      ).terms,
    );
  }
  const conditions: SymbolicClassCondition[] = [
    ...first.conditions,
    Object.freeze({
      kind: 'equal' as const,
      left: expressionPower(c.expression, 2),
      right: mu.expression,
    }),
  ];
  return {
    conditions: Object.freeze(conditions),
    elements: gsoClassElements(parameter),
    terms: squareSimilitudeTerms(domain, character, mu, c, sources, budget),
    parameter: Object.freeze({
      kind: 'square' as const,
      orthogonal,
      multiplier: mu,
      scalarRoot: c,
    }),
  };
}

/** Evaluate either proper class branch with a previously normalized connected label. */
export function gsoClassValue(
  source: GSOCharacterData,
  parameter: GSOSquareClass | GSONonsquareClass,
  budget: number,
): {
  readonly parameter: GSOSquareClass | GSONonsquareClass;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly elements: readonly SymbolicElement[];
  readonly terms: readonly OrthogonalCharacterTerm[];
} {
  const { domain, character, symbols } = source;
  if (parameter.kind === 'nonsquare') {
    const data = nonsquareClass(domain, parameter);
    return {
      parameter: data.parameter,
      conditions: data.conditions,
      elements: data.elements,
      terms: nonsquareTerms(domain, character, symbols.negative, data, budget),
    };
  }
  if (parameter.kind === 'square') {
    return squareValue(domain.coset ?? domain.group, domain, character, parameter, budget);
  }
  throw new RangeError('Specify square or nonsquare GSO data');
}

/** An odd-field GSO(2n) character on a supplied class of either multiplier type. */
export class GSOCharacterExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** The marked SO source and its extension or Clifford induction. */
  readonly character: GSOCharacter;
  readonly parameter: GSOSquareClass | GSONonsquareClass;
  /** Full irreducible degree, including the factor two on an induced pair. */
  readonly degree: ValuePolynomial;
  /** Determinant characters followed by a single multiplier character. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  /** Class and field conditions, checked also when the character value vanishes. */
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /** Construct a marked lift in the SO vector frame at odd q.
   * @throws RangeError for incompatible data, unsupported local traces or a term limit. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GSOCharacter,
    parameter: GSOSquareClass | GSONonsquareClass,
    maximumTerms: number = 100_000,
  ) {
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const data = gsoCharacterData(input, character);
    const { domain } = data;
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.character = data.character;
    this.degree = data.degree;
    this.characterCoordinates = data.coordinates;
    this.characterConditions = data.conditions;
    const value = gsoClassValue(data, parameter, budget);
    this.parameter = value.parameter;
    this.conditions = value.conditions;
    this.#elements = value.elements;
    this.terms = value.terms;
    Object.freeze(this);
  }

  /** Validate the field, class and dual character, then evaluate in exact cyclotomic arithmetic. */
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

/** Evaluate an irreducible of full connected GSO in the supplied SO vector frame at odd q.
 * @throws RangeError for invalid labels, unsupported local traces or a term-budget overflow. */
export function gsoCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GSOCharacter,
  parameter: GSOSquareClass | GSONonsquareClass,
  maximumTerms?: number,
): GSOCharacterExpression {
  return new GSOCharacterExpression(input, character, parameter, maximumTerms);
}
