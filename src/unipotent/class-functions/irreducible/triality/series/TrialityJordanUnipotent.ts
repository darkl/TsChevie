import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { embeddedTwistings } from '../../../../../rootdata/Twistings.js';
import { unipotentCharacters } from '../../../../UnipotentCharacters.js';
import { greenTable } from '../../../../green/ValueTables.js';
import { integralTypeAPolynomial } from '../../../../type-a/TypeAFactorization.js';
import type { UnipotentCharacter } from '../../../../UnipotentCharacterTypes.js';
import {
  trialityCharacterData,
  trialityFourier,
} from '../../../../type-d/triality/TrialityCharacters.js';
import { trialityCosetClass } from '../../../../levi/shared/TrialityLevi.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import { trialityClassInput } from '../classes/TrialityClassInput.js';
import { trialityClassContributions } from '../classes/TrialityClassContributions.js';
import type { TrialityClassData, TrialityOrdinaryClass } from '../classes/TrialityClassTypes.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from '../TrialityJordanClass.js';
import {
  trialityUnipotentClassMark,
  type PublishedClass,
} from '../classes/TrialityUnipotentClassMarks.js';
import type { TrialitySuppliedJordanClass } from '../toral/TrialityToralTypes.js';

const principalCache = new WeakMap<TrialityOrdinaryClass, readonly RationalLaurentPolynomial[]>();

/** Invert the seven uniform torus columns using the existing preferred Weyl extensions. */
function principalValues(
  data: TrialityClassData<TrialityOrdinaryClass>,
): readonly RationalLaurentPolynomial[] {
  const cached = principalCache.get(data.parameter);
  if (cached !== undefined) {
    return cached;
  }
  const W = trialityCharacterData();
  const sums = W.characters.map(() => LaurentPolynomial.of(0));
  const seen = new Set<number>();
  for (const T of embeddedTwistings(data.coset, [])) {
    const c = trialityCosetClass(data.coset.W, T.F);
    if (seen.has(c)) {
      throw new RangeError('Duplicate triality torus type in the principal transform');
    }
    seen.add(c);
    const dl = trialityClassContributions(T, data).reduce(
      (sum, e) => sum.add(e.coefficient),
      LaurentPolynomial.of(0),
    );
    for (let i = 0; i < sums.length; i++) {
      sums[i] = sums[i].add(dl.mul(W.classSizes[c] * W.characters[i][c]));
    }
  }
  if (seen.size !== W.classSizes.length) {
    throw new RangeError(
      'The triality principal transform requires all seven rational torus types',
    );
  }
  const result = Object.freeze(sums.map((p) => new RationalLaurentPolynomial(p, W.order)));
  principalCache.set(data.parameter, result);
  return result;
}

function scale(value: RationalLaurentPolynomial, scalar: Rational): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(
    value.numerator.mul(scalar.numerator),
    value.denominator * scalar.denominator,
  );
}

function add(
  left: RationalLaurentPolynomial,
  right: RationalLaurentPolynomial,
): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(
    left.numerator.mul(right.denominator).add(right.numerator.mul(left.denominator)),
    left.denominator * right.denominator,
  );
}

// GenericCharacterTables.jl charinfo [1,0..7] differs from the native Fourier row order.
const publishedNames: readonly string[] = [
  'phi1,0',
  "phi1,3'",
  'phi2,2',
  'phi2,1',
  '^3D4[-1]',
  '^3D4[1]',
  "phi1,3''",
  'phi1,6',
];

/** Use the native cuspidal Springer row with its existing Frobenius normalization.
 * Other certified non-involution strata are disjoint from its unit-norm support. */
function nonprincipalValue(data: TrialityClassData): LaurentPolynomial {
  const parameter = data.parameter;
  if (parameter instanceof TrialityInvolutionClass) {
    if (parameter.normalizedSquareProduct !== undefined) {
      return q.pow(2).mul(parameter.normalizedSquareProduct);
    }
    return LaurentPolynomial.of(0);
  }
  if (parameter.kind !== 'unipotent') {
    return LaurentPolynomial.of(0);
  }
  if (data.unipotentClasses === undefined) {
    throw new RangeError('Native triality unipotence requires its class provider');
  }
  const table = greenTable(data.unipotentClasses);
  const selected = data.unipotentClass;
  const column = table.classes.findIndex(
    ([c, a]) => c === selected.geometricIndex && a === selected.componentIndex,
  );
  if (column < 0) {
    throw new RangeError('Missing native rational Green column');
  }
  const row = table.rowNames.indexOf('cuspidal');
  if (row < 0) {
    if (data.characteristic === 2) {
      throw new RangeError('Characteristic-two triality needs its cuspidal Springer row');
    }
    return LaurentPolynomial.of(0);
  }
  return integralTypeAPolynomial(table.scalar[row][column]);
}

/** The supported class inputs share the full eight-column Fourier transform. */
abstract class TrialityUnipotentRow<Parameter extends TrialityOrdinaryClass> {
  private readonly classData: TrialityClassData<Parameter>;
  readonly coset: RootDatumCoset;
  readonly character: UnipotentCharacter;
  /** Zero-based position in the native unipotent character list. */
  readonly characterIndex: number;
  /** Generic character-table label, independent of the native row index. */
  readonly publishedCharacter: readonly [1, number];
  /** Generic class family and its unipotent mark. The eigenvalues remain in parameter. */
  readonly publishedClass: PublishedClass;
  readonly parameter: Parameter;
  /** Projection onto the seven principal almost characters. */
  readonly uniformValue: RationalLaurentPolynomial;
  /** Contribution of the eighth almost character, including this row's Fourier coefficient. */
  readonly nonuniformValue: RationalLaurentPolynomial;
  /** Normalized eighth almost character before weighting. */
  readonly nonuniformAlmostCharacter: LaurentPolynomial;
  /** Full ordinary irreducible value in q. */
  readonly value: RationalLaurentPolynomial;

  protected constructor(input: RootDatumCoset, character: number | string, parameter: Parameter) {
    const marked =
      parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass;
    if (
      parameter?.kind !== 'unipotent' &&
      parameter?.kind !== 'regular-semisimple' &&
      (!marked || parameter.coset !== input)
    ) {
      throw new RangeError(
        'Select native unipotence or an owned Jordan or regular semisimple class',
      );
    }
    const data = trialityClassInput(input, parameter);
    this.publishedClass = trialityUnipotentClassMark(data);
    const chars = unipotentCharacters(input).characters;
    let index: number;
    if (typeof character === 'number') {
      index = character;
    } else {
      index = chars.findIndex((c) => c.name === character);
    }
    if (!Number.isSafeInteger(index) || index < 0 || index >= chars.length) {
      throw new RangeError('Select a native triality unipotent character');
    }
    const published = publishedNames.indexOf(chars[index].name);
    if (published < 0) {
      throw new RangeError('Missing published triality unipotent character label');
    }
    this.publishedCharacter = Object.freeze([1, published]);
    const principal = principalValues(data);
    const row = trialityFourier()[index];
    const uniform = principal.reduce(
      (sum, v, i) => add(sum, scale(v, row[i])),
      new RationalLaurentPolynomial(0),
    );
    const cuspidal = nonprincipalValue(data);
    const nonuniform = scale(new RationalLaurentPolynomial(cuspidal), row[7]);
    this.coset = input;
    this.character = chars[index];
    this.characterIndex = index;
    this.classData = data;
    this.parameter = data.parameter;
    this.uniformValue = uniform;
    this.nonuniformAlmostCharacter = cuspidal;
    this.nonuniformValue = nonuniform;
    this.value = add(uniform, nonuniform);
    Object.freeze(this);
  }

  /** Class availability is kept separate from a genuine zero irreducible value. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.classData.conditions;
  }

  /** Validate class availability even when the row polynomial vanishes. */
  protected evaluate(
    options: Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'eigenvalues'>,
  ): bigint {
    const { q: field } = validatedEigenvalues(this.classData.coordinates, this.conditions, options);
    return this.value.evaluate(field).toBigInt();
  }
}

/** An ambient triality unipotent irreducible on a native unipotent, marked Jordan or owned regular class. */
export class TrialityJordanUnipotentValue<
  Parameter extends TrialityOrdinaryClass = TrialitySuppliedJordanClass,
> extends TrialityUnipotentRow<Parameter> {
  /** Select a native row, preserving a marked class or snapshotting a native/regular input.
   * @throws RangeError for an unknown character, foreign owner or unsupported centralizer. */
  constructor(input: RootDatumCoset, character: number | string, parameter: Parameter) {
    super(input, character, parameter);
  }

  /** Evaluate the exact polynomial after checking the field, torus equations and root conditions.
   * @throws RangeError if the field or eigenvalues do not realize the marked class. */
  specialize(
    options: Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'eigenvalues'>,
  ): bigint {
    return this.evaluate(options);
  }
}

/** Evaluate any of the eight unipotent rows on a supplied native, Jordan or regular class.
 * @throws RangeError for an unknown row, incompatible owner or unsupported class. */
export function trialityJordanUnipotentValue<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: number | string,
  parameter: Parameter,
): TrialityJordanUnipotentValue<Parameter> {
  return new TrialityJordanUnipotentValue(input, character, parameter);
}

/** Actual unipotent irreducible on a published triality involution class at odd q. */
export class TrialityInvolutionUnipotentValue extends TrialityUnipotentRow<TrialityInvolutionClass> {
  /** Select a native unipotent name or global zero-based character index.
   * @throws RangeError for an unknown row or an incompatible class. */
  constructor(
    input: RootDatumCoset,
    character: number | string,
    parameter: TrialityInvolutionClass,
  ) {
    if (!(parameter instanceof TrialityInvolutionClass)) {
      throw new RangeError('Select an owned published triality involution class');
    }
    super(input, character, parameter);
  }

  /** Exact ordinary value on a class with no free eigenvalue.
   * @throws RangeError for a non-prime-power field or characteristic two. */
  specialize(fieldSize: number | bigint): bigint {
    return this.evaluate({ fieldSize, eigenvalues: {} });
  }
}

/** Evaluate an actual unipotent row on a source-marked triality involution/mixed class, with q formal.
 * @throws RangeError for an unknown character or incompatible class. */
export function trialityInvolutionUnipotentValue(
  input: RootDatumCoset,
  character: number | string,
  parameter: TrialityInvolutionClass,
): TrialityInvolutionUnipotentValue {
  return new TrialityInvolutionUnipotentValue(input, character, parameter);
}
