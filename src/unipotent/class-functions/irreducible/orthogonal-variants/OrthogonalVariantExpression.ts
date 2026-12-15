import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational, integer, safeNumber } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import {
  expressionPower,
  immutableElement,
  thetaExpression,
} from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { OrthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import { OddOrthogonalPolarExpression } from './PolarOrthogonalExpression.js';
import { CharacteristicTwoOrthogonalCharacterExpression } from '../orthogonal/CharacteristicTwoCharacters.js';
import { orthogonalVariantDomain } from './OrthogonalVariantTransport.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import type {
  OrthogonalVariantCharacter,
  OrthogonalVariantInput,
  OrthogonalVariantParameter,
  OrthogonalSourceCharacter,
  OrthogonalSourceParameter,
  OrthogonalVariantTransport,
} from './OrthogonalVariantTypes.js';

type SourceExpression =
  | OrthogonalCharacterExpression
  | OddOrthogonalPolarExpression
  | CharacteristicTwoOrthogonalCharacterExpression;

function sourceExpression(
  input: RootDatum | RootDatumCoset,
  character: OrthogonalSourceCharacter,
  parameter: OrthogonalSourceParameter,
  maximumTerms: number,
): SourceExpression {
  if ('characteristic' in character) {
    if (character.characteristic !== 2) {
      throw new RangeError('Select characteristic two for a finite-point isogeny');
    }
    if (parameter.stratum === 'polar-quotient') {
      return new OddOrthogonalPolarExpression(input, character, parameter, maximumTerms);
    }
    if (
      parameter.kind === 'even-orthogonal' &&
      parameter.stratum === 'semisimple-cycles' &&
      parameter.characteristic === 2
    ) {
      const { minusOne, ...marked } = parameter;
      if (minusOne !== undefined) {
        throw new RangeError('Characteristic two has no separate negative fixed space');
      }
      return new CharacteristicTwoOrthogonalCharacterExpression(
        input,
        character,
        { ...marked, characteristic: 2 },
        maximumTerms,
      );
    }
    throw new RangeError('Select a characteristic-two SO class for these character labels');
  }
  if (
    parameter.stratum === 'polar-quotient' ||
    ('characteristic' in parameter && parameter.characteristic === 2)
  ) {
    throw new RangeError('The class and character must have the same defining characteristic');
  }
  return new OrthogonalCharacterExpression(input, character, parameter, maximumTerms);
}

/**
 * Ordinary irreducible values transported from SO by a certified finite-group
 * isomorphism and independent scalar characters. All parameters remain symbolic.
 */
export class OrthogonalVariantCharacterExpression {
  /** Original connected root datum, or the underlying SO datum for explicit O/GO. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Supplied form, including the disconnected O/GO descriptor when present. */
  readonly input: OrthogonalVariantInput;
  readonly character: OrthogonalVariantCharacter;
  readonly parameter: OrthogonalVariantParameter;
  /** Vector datum and Frobenius of the SO source in the certified root frame. */
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
  /** Exact root pullback and central-cocharacter basis used by this reduction. */
  readonly transport: OrthogonalVariantTransport;
  /** Delegated SO expression, with every rational component and orientation retained. */
  readonly source: SourceExpression;
  readonly degree: SourceExpression['degree'];
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly #scalars: readonly SymbolicElement[];
  readonly #centralSign: 1 | -1;
  readonly #scalarConditions: readonly SymbolicClassCondition[];

  /**
   * Use odd O/GO scalar decomposition or an even-field B/D central isogeny.
   * Connected centers require split Frobenius. The SO source labels are
   * interpreted in transport.rootOrder, including a compatible D4 fork choice.
   * @throws RangeError for incompatible root data, Frobenius, labels, scalar counts or term budgets.
   */
  constructor(
    input: OrthogonalVariantInput,
    character: OrthogonalVariantCharacter,
    parameter: OrthogonalVariantParameter,
    maximumTerms: number = 100_000,
  ) {
    const row = character.orthogonal;
    const characteristicTwo = 'characteristic' in row && row.characteristic === 2;
    const domain = orthogonalVariantDomain(
      input,
      parameter.orthogonal.kind === 'even-orthogonal',
      characteristicTwo,
    );
    const scalars = (parameter.scalars ?? []).map(immutableElement);
    if (scalars.length !== domain.scalarCount) {
      throw new RangeError('Supply exactly one scalar for each certified scalar factor');
    }
    if (scalars.some((c) => c.field.degree !== 1)) {
      throw new RangeError('Scalar factors must belong to the base field');
    }
    this.#centralSign = character.centralSign ?? 1;
    if (
      (this.#centralSign !== 1 && this.#centralSign !== -1) ||
      (!domain.finiteSign && character.centralSign !== undefined)
    ) {
      throw new RangeError('A central sign selects only the odd O scalar character');
    }
    const names = character.scalarCharacters ?? [];
    let coordinateCount = scalars.length;
    if (domain.finiteSign) {
      coordinateCount = 0;
    }
    if (names.length !== coordinateCount) {
      throw new RangeError('Supply one scalar character name per multiplicative scalar factor');
    }
    this.source = sourceExpression(
      domain.specialOrthogonal,
      row,
      parameter.orthogonal,
      maximumTerms,
    );
    const occupied = new Set(this.source.characterCoordinates.map((c) => c.name));
    for (const name of names) {
      if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) || occupied.has(name)) {
        throw new RangeError('Scalar characters need distinct identifiers');
      }
      occupied.add(name);
    }
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.input = input;
    this.transport = domain.transport;
    this.specialOrthogonal = domain.specialOrthogonal;
    this.#scalars = Object.freeze(scalars);
    let extra: Pick<OrthogonalVariantCharacter, 'centralSign' | 'scalarCharacters'>;
    if (domain.finiteSign) {
      extra = { centralSign: this.#centralSign };
    } else {
      extra = { scalarCharacters: Object.freeze([...names]) };
    }
    this.character = Object.freeze({ orthogonal: this.source.character, ...extra });
    this.parameter = Object.freeze({ orthogonal: this.source.parameter, scalars: this.#scalars });
    this.degree = this.source.degree;
    this.characterCoordinates = Object.freeze([
      ...this.source.characterCoordinates,
      ...names.map((name) =>
        Object.freeze({ name, degree: 1, sign: 1 as const, modulus: q.sub(1) }),
      ),
    ]);
    this.characterConditions = this.source.characterConditions;
    const scalarConditions: SymbolicClassCondition[] = [];
    if (domain.finiteSign) {
      scalarConditions.push(
        Object.freeze({
          kind: 'equal',
          left: expressionPower(scalars[0].expression, 2),
          right: Object.freeze({ kind: 'constant', value: 1 }),
        }),
      );
    }
    this.#scalarConditions = Object.freeze(scalarConditions);
    this.conditions = Object.freeze([...this.source.conditions, ...scalarConditions]);
    const scalarArguments = names.map((_, i) => scalars[i].expression);
    this.terms = Object.freeze(
      this.source.terms.map((term) => {
        const powers = [...(term.orthogonalPhase ?? [])];
        if (domain.finiteSign && this.#centralSign === -1) {
          powers.push(
            Object.freeze({
              argument: scalars[0].expression,
              exponent: new RationalLaurentPolynomial(q.pow(0)),
            }),
          );
        }
        return Object.freeze({
          ...term,
          ...(powers.length && { orthogonalPhase: Object.freeze(powers) }),
          theta: thetaExpression([...term.theta.argument, ...scalarArguments]),
        });
      }),
    );
    Object.freeze(this);
  }

  /**
   * Validate both class domains and all SO character residues before multiplying
   * by the scalar phase. Scalar exponents follow the SO exponents in character.
   * @throws RangeError for incompatible fields, absent classes or invalid coordinates.
   */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    const { q: fieldSize, values } = validatedEigenvalues(
      this.#scalars,
      this.#scalarConditions,
      options,
    );
    const selected = options.character ?? Array<bigint>(this.characterCoordinates.length).fill(0n);
    if (selected.length !== this.characterCoordinates.length) {
      throw new RangeError('Select one exponent for each SO and scalar character coordinate');
    }
    const residues = selected.map(integer);
    const n = this.source.characterCoordinates.length;
    const evaluated = this.source.specialize({ ...options, character: residues.slice(0, n) });
    let scalarPhase = new Rational(0);
    for (const [i, scalar] of this.#scalars.entries()) {
      let power = residues[n + i] ?? 0n;
      if (this.character.centralSign !== undefined) {
        power = BigInt(this.#centralSign === -1);
      }
      scalarPhase = scalarPhase.add(
        eigenvaluePhase(scalar.expression, fieldSize, values).mul(power),
      );
    }
    const reduced = moduloOne(scalarPhase);
    const phase = CyclotomicNumber.rootOfUnity(
      safeNumber(reduced.denominator),
      safeNumber(reduced.numerator),
    );
    return Object.freeze({
      fieldSize,
      degree: this.degree.evaluate(fieldSize).toBigInt(),
      value: evaluated.value.mul(phase),
      terms: Object.freeze(
        evaluated.terms.map((t) =>
          Object.freeze({
            coefficient: t.coefficient,
            theta: t.theta.mul(phase),
            contribution: t.contribution.mul(phase),
          }),
        ),
      ),
    });
  }
}

/**
 * Evaluate a supplied ordinary label on an orthogonal variant that has the
 * certified scalar-times-SO reduction. Odd O/GO use their actual scalar c.
 * Spin, adjoint, compatible half-spin and connected central-torus forms use
 * characteristic-two finite-point isomorphisms in the displayed pinned frame.
 * @throws RangeError when the reduction, scalar factors or supplied labels are incompatible.
 */
export function orthogonalVariantCharacterExpression(
  input: OrthogonalVariantInput,
  character: OrthogonalVariantCharacter,
  parameter: OrthogonalVariantParameter,
  maximumTerms: number = 100_000,
): OrthogonalVariantCharacterExpression {
  return new OrthogonalVariantCharacterExpression(input, character, parameter, maximumTerms);
}
