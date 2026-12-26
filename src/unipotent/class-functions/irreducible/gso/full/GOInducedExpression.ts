// Graph orbits and their two transports are proved in docs/orthogonal-outer-ordinary.md.
import { Rational } from '../../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { polynomialCombination } from '../../../../green/GreenKernel.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../../symbolic/SymbolicElementTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import { immutableElement, expressionPower } from '../../../symbolic/SymbolicElementArithmetic.js';
import { outerClassData } from '../../full-orthogonal/OuterClasses.js';
import {
  OrthogonalCharacterTerms,
  specializeOrthogonalCharacter,
} from '../../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { GSOCharacterExpression } from '../GSOCharacterExpression.js';
import { nonsquareOuterClass } from '../GSOClass.js';
import { gsoCharacterData } from '../GSOCharacterData.js';
import type { GSOCharacter } from '../GSOTypes.js';
import type { GOInducedClass } from './GOInducedTypes.js';

/** An irreducible GO character induced from a graph-noninvariant GSO row. */
export class GOInducedCharacterExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** One of the two graph-conjugate GSO rows, in the existing marked extension convention. */
  readonly character: GSOCharacter;
  /** Original proper or improper rational similitude class, retaining its multiplier and marks. */
  readonly parameter: GOInducedClass;
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly OrthogonalCharacterTerm[];
  /** The two connected evaluations. Empty on either outer component, where induction is zero. */
  readonly sources: readonly GSOCharacterExpression[];
  readonly #elements: readonly SymbolicElement[];

  /** Sum the two connected traces, or construct a validated zero on an improper similitude.
   * After the spinor swap the positive fixed symbol must be degenerate (absence counts).
   * For a nondegenerate negative symbol, graph conjugation changes just the multiplier lift.
   * Otherwise it exchanges the two SO embeddings.
   * @throws RangeError for an invariant source, invalid labels, class data or a term overflow. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GSOCharacter,
    parameter: GOInducedClass,
    maximumTerms: number = 100_000,
  ) {
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const data = gsoCharacterData(input, character);
    const row = data.character.orthogonal;
    if (data.graphAction === 'invariant') {
      throw new RangeError('GO induction requires a graph-noninvariant GSO row');
    }
    this.group = data.domain.group;
    if (data.domain.coset) {
      this.coset = data.domain.coset;
    }
    this.character = data.character;
    this.degree = polynomialCombination([[data.degree, 2]]);
    this.characterCoordinates = data.coordinates;
    this.characterConditions = data.conditions;
    const sums = new OrthogonalCharacterTerms();
    if (parameter.kind === 'connected') {
      const point = parameter.class;
      const first = new GSOCharacterExpression(input, this.character, point, budget);
      let second: GSOCharacterExpression;
      if (data.graphAction === 'multiplier') {
        let extension: 1 | -1 = -1;
        if (this.character.extension === -1) {
          extension = 1;
        }
        second = new GSOCharacterExpression(input, { ...this.character, extension }, point, budget);
      } else if (point.kind === 'nonsquare') {
        let orientation: 'even' | 'odd' = 'odd';
        if (point.orientation === 'odd') {
          orientation = 'even';
        }
        second = new GSOCharacterExpression(
          input,
          this.character,
          { ...point, orientation },
          budget,
        );
      } else {
        let orientation: 'even' | 'odd' = 'odd';
        if (row.orientation === 'odd') {
          orientation = 'even';
        }
        second = new GSOCharacterExpression(
          input,
          { ...this.character, orthogonal: { ...row, orientation } },
          point,
          budget,
        );
      }
      this.sources = Object.freeze([first, second]);
      this.parameter = Object.freeze({ kind: 'connected', class: first.parameter });
      this.conditions = first.conditions;
      const marked = first.parameter;
      let cycles;
      if (marked.kind === 'square') {
        cycles = marked.orthogonal.cycles;
      } else {
        cycles = marked.cycles;
      }
      this.#elements = Object.freeze([
        marked.multiplier,
        marked.scalarRoot,
        ...cycles.map((c) => c.element),
      ]);
      let count = 0;
      for (const source of this.sources) {
        for (const term of source.terms) {
          if (++count > budget) {
            throw new RangeError('GO induction exceeds maximumTerms');
          }
          sums.add(
            term.theta.argument,
            term.coefficient,
            new Rational(1),
            term.quadraticMinusOne,
            term.orthogonalPhase,
          );
        }
      }
    } else if (parameter.kind === 'nonsquare-outer') {
      const normalized = nonsquareOuterClass(data.domain.rank, parameter);
      this.sources = Object.freeze([]);
      this.parameter = Object.freeze({ kind: 'nonsquare-outer', ...normalized.parameter });
      this.conditions = normalized.conditions;
      this.#elements = normalized.elements;
    } else if (parameter.kind === 'square-outer') {
      const mu = immutableElement(parameter.multiplier),
        c = immutableElement(parameter.scalarRoot);
      if (mu.field.degree !== 1 || c.field.degree !== 1) {
        throw new RangeError('Square outer GO data need a base-field multiplier and scalar root');
      }
      const validator = outerClassData(data.domain, parameter.orthogonal);
      if (validator.parameter.kind !== 'odd-field') {
        throw new RangeError('Expected odd-field outer class data');
      }
      this.sources = Object.freeze([]);
      this.parameter = Object.freeze({
        kind: 'square-outer',
        multiplier: mu,
        scalarRoot: c,
        orthogonal: validator.parameter,
      });
      this.conditions = Object.freeze([
        ...validator.conditions,
        Object.freeze({
          kind: 'equal' as const,
          left: expressionPower(c.expression, 2),
          right: mu.expression,
        }),
      ]);
      this.#elements = Object.freeze([mu, c, ...validator.elements]);
    } else {
      throw new RangeError('Select a connected, square-outer or nonsquare-outer GO class');
    }
    this.terms = sums.finish();
    Object.freeze(this);
  }

  /** Check every class and dual-character condition even when the induced value is zero. */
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

/** Induce a certified noninvariant GSO row to full GO on any supplied odd-field rational class.
 * @throws RangeError outside the certified row family or for invalid character and class data. */
export function goInducedCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GSOCharacter,
  parameter: GOInducedClass,
  maximumTerms?: number,
): GOInducedCharacterExpression {
  return new GOInducedCharacterExpression(input, character, parameter, maximumTerms);
}
