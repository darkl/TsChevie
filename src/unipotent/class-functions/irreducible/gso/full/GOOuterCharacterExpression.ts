import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../../symbolic/SymbolicElementTypes.js';
import { elementPower, elementProduct } from '../../../symbolic/SymbolicElementArithmetic.js';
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
import { nonsquareOuterClass } from '../GSOClass.js';
import { goOuterSteinbergData } from './GOOuterSteinberg.js';
import { goOuterRowModel, type GOOuterRowContext } from './GOOuterRows.js';
import type {
  GONonsquareOuterCharacter,
  GONonsquareOuterClass,
  GOWeightedLineCharacter,
} from '../GSOTypes.js';

/** Odd-q GO traces for canonical trivial, Steinberg, polar, polar dual and weighted-line rows. */
export class GONonsquareOuterCharacterExpression {
  /** The original vector frame of SO. */
  readonly group: RootDatum;
  /** Supplied Frobenius action, when the vector datum is given as a coset. */
  readonly coset?: RootDatumCoset;
  /** The supplied irreducible row and its canonical component-extension choice. */
  readonly character: GONonsquareOuterCharacter | GOWeightedLineCharacter;
  /** Immutable class snapshot with merged primaries and descending Jordan partitions. */
  readonly parameter: GONonsquareOuterClass;
  /** Full irreducible degree, independent of the chosen extension sign and multiplier twist. */
  readonly degree: LaurentPolynomial;
  /** The line character when present, followed by the rational multiplier character. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  /** Nontriviality of the line character, checked even when no fixed line occurs. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  /** Rational field, reciprocal-orbit and nonsquare-multiplier constraints. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** Exact coefficients with one multiplier argument or a line argument followed by the multiplier. */
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /** Construct a canonical GO trace on a supplied odd-q nonsquare improper class.
   * Polar rows, their duals and line inductions require rank at least three.
   * Polar quotient fibres require rank at least four. The eigenvalues refer to g itself.
   * @see GONonsquareOuterCharacter
   * @see GOWeightedLineCharacter
   * @throws RangeError for any other row, dimension or incompatible class. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GONonsquareOuterCharacter | GOWeightedLineCharacter,
    parameter: GONonsquareOuterClass,
  ) {
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    const n = domain.rank;
    const { row, extension, multiplierCharacter: name } = character;
    const model = goOuterRowModel(row);
    if (
      (extension !== 1 && extension !== -1) ||
      typeof name !== 'string' ||
      !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(name)
    ) {
      throw new RangeError(
        'Choose a certified GO row with extension sign and multiplier character',
      );
    }
    if (n < model.minimumRank) {
      if (model.minimumRank === 4) {
        throw new RangeError('A polar quotient fibre requires ambient vector rank at least four');
      }
      throw new RangeError('Singular-line GO rows require vector rank at least three');
    }
    const names: string[] = [];
    const characterConditions: OrthogonalCharacterCondition[] = [];
    if (model.kind === 'line') {
      if (!('lineCharacter' in character)) {
        throw new RangeError('Choose a line character distinct from the multiplier');
      }
      const line = character.lineCharacter;
      if (typeof line !== 'string' || !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(line) || line === name) {
        throw new RangeError('Choose a valid line character name distinct from the multiplier');
      }
      names.push(line);
      characterConditions.push(Object.freeze({ kind: 'nontrivial-character', coordinate: 0 }));
    }
    names.push(name);
    const data = nonsquareOuterClass(n, parameter);
    const { multiplier: mu } = data.parameter;
    const context: GOOuterRowContext = {
      blocks: data.blocks,
      steinberg: goOuterSteinbergData(
        n,
        data.parameter.exchanged.rank,
        data.blocks,
        data.exchanged.identity,
      ),
    };
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.character = Object.freeze({ ...character });
    this.characterCoordinates = Object.freeze(
      names.map((name) => Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) })),
    );
    this.characterConditions = Object.freeze(characterConditions);
    this.conditions = data.conditions;
    this.#elements = data.elements;
    this.parameter = data.parameter;
    this.degree = model.degree(n, domain.form);
    const terms = new OrthogonalCharacterTerms();
    const sign = new Rational(extension);
    if (model.kind === 'line') {
      for (const { block, coefficient } of model.coefficients(context)) {
        const opposite = elementProduct([mu, elementPower(block.element, -1)]);
        terms.add([block.element.expression, mu.expression], coefficient, sign);
        terms.add([opposite.expression, mu.expression], coefficient, sign);
      }
    } else {
      terms.add([mu.expression], model.trace(context), sign);
    }
    this.terms = terms.finish();
    Object.freeze(this);
  }

  /** Specialize q, eigenvalue phases and character residues after checking the rational class.
   * Character residues follow characterCoordinates, with the optional line character first.
   * Conditions are checked even when terms is empty.
   * @throws RangeError for an invalid field, orbit, line character or character-coordinate count. */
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
 * The extension sign selects the canonical action or its component twist.
 * @see GONonsquareOuterCharacter
 * @see GOWeightedLineCharacter
 * @throws RangeError for unsupported characters or inconsistent primary data. */
export function goNonsquareOuterCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GONonsquareOuterCharacter | GOWeightedLineCharacter,
  parameter: GONonsquareOuterClass,
): GONonsquareOuterCharacterExpression {
  return new GONonsquareOuterCharacterExpression(input, character, parameter);
}
