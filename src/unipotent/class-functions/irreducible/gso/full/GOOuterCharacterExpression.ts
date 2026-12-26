import { q } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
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
import { gsoRowData } from '../GSOCharacterData.js';
import { goOuterOrdinaryTerms } from './GOOuterOrdinary.js';
import { nonsquareOuterClass } from '../GSOClass.js';
import { goOuterSteinbergData } from './GOOuterSteinberg.js';
import { goOuterRowModel, type GOOuterRowContext } from './GOOuterRows.js';
import type {
  GONonsquareOuterCharacter,
  GONonsquareOuterClass,
  GOWeightedLineCharacter,
  GOOuterCharacter,
  GOOuterCharacterDegree,
} from '../GSOTypes.js';

/** Ordered odd-q GO traces for graph-invariant ordinary rows and canonical line inductions. */
export class GONonsquareOuterCharacterExpression<
  C extends GOOuterCharacter = GONonsquareOuterCharacter | GOWeightedLineCharacter,
> {
  /** The original vector frame of SO. */
  readonly group: RootDatum;
  /** Supplied Frobenius action, when the vector datum is given as a coset. */
  readonly coset?: RootDatumCoset;
  /** The supplied irreducible row and its canonical component-extension choice. */
  readonly character: C;
  /** Immutable class snapshot with merged primaries and descending Jordan partitions. */
  readonly parameter: GONonsquareOuterClass;
  /** Full irreducible degree, independent of the chosen extension sign and multiplier twist. */
  readonly degree: GOOuterCharacterDegree<C>;
  /** Free determinant or line characters followed by the rational multiplier character. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  /** Dual orbit and line conditions, checked even for a zero trace. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  /** Rational field, reciprocal-orbit and nonsquare-multiplier constraints. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** Exact coefficients, multiplier and determinant arguments, and prescribed phases. */
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #elements: readonly SymbolicElement[];

  /** Construct a canonical GO trace on a supplied odd-q nonsquare improper class.
   * Polar rows, their duals and line inductions require rank at least three.
   * Polar quotient fibres require rank at least four. The eigenvalues refer to g itself.
   * A native unipotent row uses its ordered O extension and vector character index.
   * An ordinary row keeps the supplied GSO label and orders the GO extensions separately.
   * @see GOOrdinaryCharacter
   * @see GOUnipotentCharacter
   * @see GONonsquareOuterCharacter
   * @see GOWeightedLineCharacter
   * @throws RangeError for an invalid row, incompatible class or computational term limit. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: C,
    parameter: GONonsquareOuterClass,
    maximumTerms: number = 100_000,
  ) {
    const budget = enumerationBudget(maximumTerms, 'maximumTerms');
    const { extension } = character;
    if (extension !== 1 && extension !== -1) {
      throw new RangeError('Choose a GO extension sign');
    }
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    const n = domain.rank;
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    const data = nonsquareOuterClass(n, parameter);
    this.conditions = data.conditions;
    this.#elements = data.elements;
    this.parameter = data.parameter;
    if (character.row === 'ordinary') {
      const source = gsoRowData(domain, character.connected);
      this.character = Object.freeze(Object.assign({}, character, { connected: source.character }));
      this.characterCoordinates = source.coordinates;
      this.characterConditions = source.conditions;
      this.degree = source.degree as GOOuterCharacterDegree<C>;
      this.terms = goOuterOrdinaryTerms(source, extension, data, budget);
      Object.freeze(this);
      return;
    }
    const name = character.multiplierCharacter;
    const model = goOuterRowModel(character, domain, budget);
    if (typeof name !== 'string' || !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(name)) {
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
    const { multiplier: mu } = data.parameter;
    const context: GOOuterRowContext = {
      ...data,
      steinberg: goOuterSteinbergData(
        n,
        data.parameter.exchanged.rank,
        data.blocks,
        data.exchanged.identity,
      ),
    };
    this.character = Object.freeze(Object.assign({}, character));
    this.characterCoordinates = Object.freeze(
      names.map((name) => Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) })),
    );
    this.characterConditions = Object.freeze(characterConditions);
    // Preserve integral degrees for the existing fixed row selectors.
    this.degree = model.degree(n, domain.form) as GOOuterCharacterDegree<C>;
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
    const row = this.character;
    if (row.row === 'ordinary') {
      return specializeOrthogonalCharacter(
        { ...this, character: row.connected.orthogonal },
        this.#elements,
        options,
      );
    }
    return specializeOrthogonalCharacter(
      { ...this, character: { factors: [] } },
      this.#elements,
      options,
    );
  }
}

/** Evaluate an ordered ordinary GO extension or canonical line induction on the odd-q nonsquare outer coset.
 * A native unipotent row is graph invariant and uses the extension order of the O evaluator.
 * Polar rows, their duals and weighted-line rows accept Jordan classes in vector rank at least three.
 * A polar quotient fibre requires ambient vector rank at least four.
 * The extension sign selects the ordered action or its component twist.
 * An ordinary row uses the GSO label, with free factor coordinates before the multiplier.
 * @see GOOrdinaryCharacter
 * @see GOUnipotentCharacter
 * @see GONonsquareOuterCharacter
 * @see GOWeightedLineCharacter
 * @throws RangeError for invalid characters, inconsistent primary data or a term-budget overflow. */
export function goNonsquareOuterCharacterExpression<C extends GOOuterCharacter>(
  input: RootDatum | RootDatumCoset,
  character: C,
  parameter: GONonsquareOuterClass,
  maximumTerms?: number,
): GONonsquareOuterCharacterExpression<C> {
  return new GONonsquareOuterCharacterExpression(input, character, parameter, maximumTerms);
}
