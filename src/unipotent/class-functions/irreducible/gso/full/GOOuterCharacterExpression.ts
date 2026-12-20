import { ONE, ZERO, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../../symbolic/SymbolicElementTypes.js';
import { selectOrthogonalBlock } from '../../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import {
  OrthogonalCharacterTerms,
  specializeOrthogonalCharacter,
} from '../../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { nonsquarePrimaries } from '../GSOClass.js';
import type { GONonsquareOuterCharacter, GONonsquareOuterClass } from '../GSOTypes.js';

/** Odd-q GO traces for the canonical trivial, Steinberg and polar extensions and their twists. */
export class GONonsquareOuterCharacterExpression {
  /** The original vector frame of SO. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: GONonsquareOuterCharacter;
  readonly parameter: GONonsquareOuterClass;
  readonly degree: LaurentPolynomial;
  /** Single free generator on the rational multiplier. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /** Construct the signed trace on an improper similitude with nonsquare multiplier.
   * @throws RangeError for any other row, dimension or incompatible class. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GONonsquareOuterCharacter,
    parameter: GONonsquareOuterClass,
  ) {
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    const n = domain.rank;
    const { row, extension, multiplierCharacter: name } = character;
    if (
      !['steinberg', 'trivial', 'polar-r', 'polar-s'].includes(row) ||
      (extension !== 1 && extension !== -1) ||
      typeof name !== 'string' ||
      !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(name)
    ) {
      throw new RangeError(
        'Choose a certified GO row with extension sign and multiplier character',
      );
    }
    const polar = row === 'polar-r' || row === 'polar-s';
    if (polar && n < 3) {
      throw new RangeError('Polar GO rows require vector rank at least three');
    }
    const r = parameter.exchanged?.rank;
    if (!Number.isSafeInteger(r) || r < 0 || 2 * r + 1 > n || 'form' in parameter.exchanged) {
      throw new RangeError(
        'An outer nonsquare similitude requires a return space of dimension 2r+1',
      );
    }
    const { mu, c, blocks, conditions, elements } = nonsquarePrimaries(parameter, n - (2 * r + 1));
    const fixed = selectOrthogonalBlock(r, parameter.exchanged.unipotentLabel);
    const semisimple =
      fixed.identity &&
      blocks.every((block) => block.unipotentPartition.length === block.multiplicity);
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.character = Object.freeze({ ...character });
    this.characterCoordinates = Object.freeze([
      Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) }),
    ]);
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
      // Digne–Michel, Prop. 2.13. The common split multiplier cancels in the rank difference.
      let splitRank = r,
        exponent = 2 * r * r;
      for (const block of blocks) {
        const m = block.multiplicity;
        exponent += (block.length * m * (m - 1)) / 2;
        if (block.sign === 1) {
          splitRank += m;
        } else {
          splitRank += Math.floor(m / 2);
        }
      }
      if (semisimple) {
        terms.add(
          [mu.expression],
          q.pow(exponent),
          new Rational(extension * (-1) ** (n - 1 - splitRank)),
        );
      }
    } else {
      // The actual permutation action fixes both extension intertwiners.
      // The mixed pencil has radical dimension twice the number of Jordan blocks.
      // See docs/orthogonal-similitudes.md#polar-traces-on-mixed-nonsquare-outer-classes.
      let positive = ZERO,
        negative = ZERO;
      for (const block of blocks) {
        if (block.length !== 1) {
          continue;
        }
        const t = q.mul(block.sign);
        const fixedDimension = block.unipotentPartition.length;
        const lines = t.pow(fixedDimension).sub(1).divExact(t.sub(1));
        if (block.sign === 1) {
          positive = positive.add(lines);
        } else {
          negative = negative.add(lines);
        }
      }
      const degrees = q
        .pow(2 * (n - 1))
        .sub(1)
        .divExact(q.pow(2).sub(1));
      let trace: LaurentPolynomial;
      if (row === 'polar-r') {
        this.degree = degrees.mul(q.pow(2));
        trace = positive.sub(negative);
      } else {
        this.degree = degrees
          .mul(q)
          .add(q.pow(n - 1).mul(1 - 2 * Number(domain.form === 'nonsplit')));
        trace = positive.add(negative).sub(1);
      }
      terms.add([mu.expression], trace, new Rational(extension));
    }
    this.terms = terms.finish();
    Object.freeze(this);
  }

  /** Check the rational class before evaluating the multiplier twist, including on a zero trace. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalCharacter(
      { ...this, character: { factors: [] }, characterConditions: [] },
      this.#elements,
      options,
    );
  }
}

/** Evaluate a canonical GO trivial, Steinberg or polar extension on the odd-field nonsquare outer coset.
 * Polar rows accept arbitrary supplied Jordan classes in vector rank at least three.
 * @throws RangeError for unsupported characters or inconsistent primary data. */
export function goNonsquareOuterCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GONonsquareOuterCharacter,
  parameter: GONonsquareOuterClass,
): GONonsquareOuterCharacterExpression {
  return new GONonsquareOuterCharacterExpression(input, character, parameter);
}
