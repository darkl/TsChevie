import { ONE, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../../symbolic/SymbolicElementTypes.js';
import { elementPower, elementProduct } from '../../../symbolic/SymbolicElementArithmetic.js';
import { selectOrthogonalBlock } from '../../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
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
import { nonsquarePrimaries } from '../GSOClass.js';
import { goOuterLineCoefficients } from './GOOuterLineInduction.js';
import { goOuterSteinbergData, goOuterSteinbergTrace } from './GOOuterSteinberg.js';
import { goOuterPolarDegree, goOuterPolarTraces, goOuterPolarDualTraces } from './GOOuterPolar.js';
import type {
  GONonsquareOuterCharacter,
  GONonsquareOuterClass,
  GOWeightedLineCharacter,
} from '../GSOTypes.js';

/** Odd-q GO traces for canonical trivial, Steinberg, polar, polar dual and weighted-line rows. */
export class GONonsquareOuterCharacterExpression {
  /** The original vector frame of SO. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: GONonsquareOuterCharacter | GOWeightedLineCharacter;
  readonly parameter: GONonsquareOuterClass;
  readonly degree: LaurentPolynomial;
  /** The line character when present, followed by the rational multiplier character. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  /** Nontriviality of the line character, checked even when no fixed line occurs. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /** Construct the signed trace on an improper similitude with nonsquare multiplier.
   * @throws RangeError for any other row, dimension or incompatible class. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GONonsquareOuterCharacter | GOWeightedLineCharacter,
    parameter: GONonsquareOuterClass,
  ) {
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    const n = domain.rank;
    const { row, extension, multiplierCharacter: name } = character;
    const weighted =
      row === 'weighted-line' ||
      row === 'weighted-line-steinberg' ||
      row === 'weighted-line-polar-r' ||
      row === 'weighted-line-polar-s';
    if (
      ![
        'steinberg',
        'trivial',
        'polar-r',
        'polar-s',
        'polar-r-dual',
        'polar-s-dual',
        'weighted-line',
        'weighted-line-steinberg',
        'weighted-line-polar-r',
        'weighted-line-polar-s',
      ].includes(row) ||
      (extension !== 1 && extension !== -1) ||
      typeof name !== 'string' ||
      !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(name)
    ) {
      throw new RangeError(
        'Choose a certified GO row with extension sign and multiplier character',
      );
    }
    const dual = row === 'polar-r-dual' || row === 'polar-s-dual';
    const polar = row === 'polar-r' || row === 'polar-s' || dual;
    if ((polar || weighted) && n < 3) {
      throw new RangeError('Singular-line GO rows require vector rank at least three');
    }
    if ((row === 'weighted-line-polar-r' || row === 'weighted-line-polar-s') && n < 4) {
      throw new RangeError('A polar quotient fibre requires ambient vector rank at least four');
    }
    const names: string[] = [];
    const characterConditions: OrthogonalCharacterCondition[] = [];
    if (
      character.row === 'weighted-line' ||
      character.row === 'weighted-line-steinberg' ||
      character.row === 'weighted-line-polar-r' ||
      character.row === 'weighted-line-polar-s'
    ) {
      const line = character.lineCharacter;
      if (typeof line !== 'string' || !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(line) || line === name) {
        throw new RangeError('Choose a valid line character name distinct from the multiplier');
      }
      names.push(line);
      characterConditions.push(Object.freeze({ kind: 'nontrivial-character', coordinate: 0 }));
    }
    names.push(name);
    const r = parameter.exchanged?.rank;
    if (!Number.isSafeInteger(r) || r < 0 || 2 * r + 1 > n || 'form' in parameter.exchanged) {
      throw new RangeError(
        'An outer nonsquare similitude requires a return space of dimension 2r+1',
      );
    }
    const { mu, c, blocks, conditions, elements } = nonsquarePrimaries(parameter, n - (2 * r + 1));
    const fixed = selectOrthogonalBlock(r, parameter.exchanged.unipotentLabel);
    const steinberg = goOuterSteinbergData(n, r, blocks, fixed.identity);
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.character = Object.freeze({ ...character });
    this.characterCoordinates = Object.freeze(
      names.map((name) => Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) })),
    );
    this.characterConditions = Object.freeze(characterConditions);
    this.conditions = conditions;
    this.#elements = elements;
    this.parameter = Object.freeze({
      multiplier: mu,
      scalarRoot: c,
      cycles: blocks,
      exchanged: Object.freeze({ ...parameter.exchanged }),
    });
    const terms = new OrthogonalCharacterTerms();
    if (row === 'trivial') {
      this.degree = ONE;
      terms.add([mu.expression], ONE, new Rational(extension));
    } else if (row === 'steinberg') {
      this.degree = q.pow(n * (n - 1));
      terms.add([mu.expression], goOuterSteinbergTrace(steinberg), new Rational(extension));
    } else if (dual) {
      let source: 'polar-r' | 'polar-s' = 'polar-r';
      if (row === 'polar-s-dual') {
        source = 'polar-s';
      }
      this.degree = goOuterPolarDegree(n, domain.form, source, true);
      terms.add(
        [mu.expression],
        goOuterPolarDualTraces(blocks, steinberg)[source],
        new Rational(extension),
      );
    } else if (weighted) {
      const epsilon = 1 - 2 * Number(domain.form === 'nonsplit');
      let degree = q
        .pow(n)
        .sub(epsilon)
        .mul(q.pow(n - 1).add(epsilon))
        .divExact(q.sub(1));
      if (row === 'weighted-line-steinberg') {
        degree = degree.mul(q.pow((n - 1) * (n - 2)));
      } else if (row === 'weighted-line-polar-r') {
        degree = degree.mul(goOuterPolarDegree(n - 1, domain.form, 'polar-r'));
      } else if (row === 'weighted-line-polar-s') {
        degree = degree.mul(goOuterPolarDegree(n - 1, domain.form, 'polar-s'));
      }
      this.degree = degree;
      // Each fixed line carries its scalar and the selected quotient-fibre trace.
      for (const { block, coefficient } of goOuterLineCoefficients(blocks, steinberg, row)) {
        const opposite = elementProduct([mu, elementPower(block.element, -1)]);
        terms.add([block.element.expression, mu.expression], coefficient, new Rational(extension));
        terms.add([opposite.expression, mu.expression], coefficient, new Rational(extension));
      }
    } else {
      // The same ordered permutation traces are used for the polar quotient fibres.
      if (row !== 'polar-r' && row !== 'polar-s') {
        throw new Error('Expected an ordered polar GO row');
      }
      this.degree = goOuterPolarDegree(n, domain.form, row);
      terms.add([mu.expression], goOuterPolarTraces(blocks)[row], new Rational(extension));
    }
    this.terms = terms.finish();
    Object.freeze(this);
  }

  /** Check the rational class before evaluating the multiplier twist, including on a zero trace. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalCharacter(
      { ...this, character: { factors: [] } },
      this.#elements,
      options,
    );
  }
}

/** Evaluate a canonical GO row on the odd-field nonsquare outer coset.
 * Polar rows, their duals and weighted-line rows accept Jordan classes in vector rank at least three.
 * A polar quotient fibre requires ambient vector rank at least four.
 * @throws RangeError for unsupported characters or inconsistent primary data. */
export function goNonsquareOuterCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GONonsquareOuterCharacter | GOWeightedLineCharacter,
  parameter: GONonsquareOuterClass,
): GONonsquareOuterCharacterExpression {
  return new GONonsquareOuterCharacterExpression(input, character, parameter);
}
