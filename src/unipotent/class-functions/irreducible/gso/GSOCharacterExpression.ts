import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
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
import { outerSymbols } from '../full-orthogonal/OuterExpression.js';
import {
  normalizedOrthogonalCharacter,
  orthogonalCharacterDomain,
  orthogonalCharacterDegree,
  orthogonalCharacterCoordinates,
  type OrthogonalCharacterDomain,
} from '../orthogonal/OrthogonalCharacterDomain.js';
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
import { nonsquareClass } from './GSOClass.js';
import { nonsquareTerms } from './GSONonsquareTerms.js';
import type { GSOCharacter, GSONonsquareClass, GSOSquareClass } from './GSOTypes.js';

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
  const descent = orthogonalScalarDescent(row, domain.rank, domain.form);
  if (descent.kind !== 'scalar-trivial') {
    throw new Error('Missing scalar descent');
  }
  const terms = new OrthogonalCharacterTerms();
  const first = new OrthogonalCharacterExpression(input, row, parameter.orthogonal, budget);
  const sources = [first];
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
      ),
    );
  }
  let count = 0;
  for (const source of sources) {
    for (const t of source.terms) {
      if (++count > budget) {
        throw new RangeError('GSO values exceed maximumTerms');
      }
      const argument = t.theta.argument.map((x, i) =>
        expressionProduct([x, expressionPower(c.expression, descent.weights[i])]),
      );
      const powers = [...(t.orthogonalPhase ?? [])];
      if (descent.offset && !descent.offset.isZero) {
        powers.push({ argument: c.expression, exponent: descent.offset });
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
    elements: Object.freeze([mu, c, ...parameter.orthogonal.cycles.map((t) => t.element)]),
    terms: terms.finish(),
    parameter: Object.freeze({ ...parameter, multiplier: mu, scalarRoot: c }),
  };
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
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    const row = normalizedOrthogonalCharacter(character.orthogonal, domain);
    const { negative } = outerSymbols(row);
    const induced = character.extension === 'induced';
    if (
      induced !== (row.constituent !== undefined) ||
      (!induced && character.extension !== 1 && character.extension !== -1)
    ) {
      throw new RangeError(
        'Select induced exactly for two nondegenerate fixed symbols, otherwise an extension sign',
      );
    }
    const name = character.multiplierCharacter;
    const { coordinates, conditions } = orthogonalCharacterCoordinates(row);
    if (
      typeof name !== 'string' ||
      !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(name) ||
      coordinates.some((c) => c.name === name)
    ) {
      throw new RangeError('Choose a distinct multiplier character identifier');
    }
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.character = Object.freeze({ ...character, orthogonal: row });
    this.degree = polynomialCombination([
      [orthogonalCharacterDegree(row, domain), 1 + Number(induced)],
    ]);
    this.characterCoordinates = Object.freeze([
      ...coordinates.map((coord, i) => {
        if (coord.sign === 1) {
          return coord;
        }
        return Object.freeze({
          ...coord,
          multiplierPower: row.factors[i].partition.reduce((a, b) => a + b, 0),
        });
      }),
      Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) }),
    ]);
    this.characterConditions = conditions;
    if (parameter.kind === 'nonsquare') {
      const data = nonsquareClass(domain, parameter);
      this.parameter = data.parameter;
      this.conditions = data.conditions;
      this.#elements = data.elements;
      this.terms = nonsquareTerms(domain, this.character, negative, data, budget);
    } else if (parameter.kind === 'square') {
      const data = squareValue(input, domain, this.character, parameter, budget);
      this.parameter = data.parameter;
      this.conditions = data.conditions;
      this.#elements = data.elements;
      this.terms = data.terms;
    } else {
      throw new RangeError('Specify square or nonsquare GSO data');
    }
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
