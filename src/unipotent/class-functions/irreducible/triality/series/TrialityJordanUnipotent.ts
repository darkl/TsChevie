import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { twistings } from '../../../../../rootdata/Twistings.js';
import { unipotentCharacters } from '../../../../UnipotentCharacters.js';
import type { UnipotentCharacter } from '../../../../UnipotentCharacterTypes.js';
import {
  trialityCharacterData,
  trialityFourier,
} from '../../../../type-d/triality/TrialityCharacters.js';
import { trialityCosetClass } from '../../../../levi/shared/TrialityLevi.js';
import { validatedEigenvalues } from '../../../symbolic/ConstrainedSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../../symbolic/SymbolicElementTypes.js';
import { trialityJordanContributions } from '../TrialityJordanContributions.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from '../TrialityJordanClass.js';
import { hasCyclicTrialityA1 } from '../TrialityInput.js';
import type { TrialitySuppliedJordanClass } from '../toral/TrialityToralTypes.js';

const principalCache = new WeakMap<
  TrialitySuppliedJordanClass,
  readonly RationalLaurentPolynomial[]
>();

/** Invert the seven uniform torus columns using the existing preferred Weyl extensions. */
function principalValues(
  parameter: TrialitySuppliedJordanClass,
): readonly RationalLaurentPolynomial[] {
  const cached = principalCache.get(parameter);
  if (cached !== undefined) {
    return cached;
  }
  const W = trialityCharacterData();
  const sums = W.characters.map(() => LaurentPolynomial.of(0));
  const seen = new Set<number>();
  for (const T of twistings(parameter.coset, [])) {
    const c = trialityCosetClass(parameter.coset.W, T.F);
    if (seen.has(c)) {
      throw new RangeError('Duplicate triality torus type in the principal transform');
    }
    seen.add(c);
    const dl = trialityJordanContributions(T, parameter).reduce(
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
  principalCache.set(parameter, result);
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

type PublishedClass =
  | TrialityInvolutionClass['publishedClass']
  | readonly [3 | 5 | 7 | 10, 0 | 1]
  | readonly [4 | 9, 0 | 1 | 2];

/** The normalized action is identity or reversal on the simple roots. Certify the
 * remaining two directions as Phi3 or Phi6 even if the containing torus changes. */
function a2Column(parameter: TrialityJordanClass): readonly [4 | 9, 0 | 1 | 2] {
  const C = parameter.centralizer;
  const action = characteristicPolynomial(C.F);
  let family: 4 | 9;
  if (
    C.phi[0] === 0 &&
    C.phi[1] === 1 &&
    action.equals(q.sub(1).pow(2).mul(q.pow(2).add(q).add(1)))
  ) {
    family = 4;
  } else if (
    C.phi[0] === 1 &&
    C.phi[1] === 0 &&
    action.equals(q.pow(2).sub(1).mul(q.pow(2).sub(q).add(1)))
  ) {
    family = 9;
  } else {
    throw new RangeError('The A2 diagram and center require a certified split or unitary action');
  }
  const label = parameter.unipotentClass.label;
  if (label === '111') {
    return Object.freeze([family, 0] as const);
  }
  if (label === '21') {
    return Object.freeze([family, 1] as const);
  }
  if (label === '3') {
    return Object.freeze([family, 2] as const);
  }
  throw new RangeError('Select an A2 unipotent label 111, 21 or 3');
}

/** The A1 root is fixed. Certify the cubic action on its full central complement. */
function cubicA1Column(parameter: TrialityJordanClass): readonly [5 | 10, 0 | 1] {
  const C = parameter.centralizer;
  const action = characteristicPolynomial(C.F);
  let family: 5 | 10;
  if (C.phi[0] !== 0) {
    throw new RangeError('The cubic-center A1 root requires normalized split Frobenius');
  }
  if (action.equals(q.pow(3).sub(1).mul(q.sub(1)))) {
    family = 5;
  } else if (action.equals(q.pow(3).add(1).mul(q.sub(1)))) {
    family = 10;
  } else {
    throw new RangeError('The A1 center requires a certified cubic Frobenius action');
  }
  const label = parameter.unipotentClass.label;
  if (label === '11') {
    return Object.freeze([family, 0] as const);
  }
  if (label === '2') {
    return Object.freeze([family, 1] as const);
  }
  throw new RangeError('Select the identity or regular cubic-center A1 unipotent label');
}

/** Identify the rational center from the normalized action on the original lattice. */
function publishedColumn(parameter: TrialitySuppliedJordanClass): PublishedClass {
  if (parameter instanceof TrialityInvolutionClass) {
    return parameter.publishedClass;
  }
  const C = parameter.centralizer;
  if (
    C.W.components.length === 1 &&
    C.W.components[0].type === 'A' &&
    C.W.rootLattice.quotient.torsion.length === 0
  ) {
    if (C.W.semisimpleRank === 1) {
      return cubicA1Column(parameter);
    }
    if (C.W.semisimpleRank === 2) {
      return a2Column(parameter);
    }
  }
  if (!hasCyclicTrialityA1(C)) {
    throw new RangeError(
      'Select a cyclic A1^3, cubic-center A1 or A2 Jordan class, or a marked triality involution',
    );
  }
  // The three simple roots contribute trace zero. Only the one-dimensional center remains.
  const trace = C.F.reduce((sum, row, i) => sum + BigInt(row[i]), 0n);
  let family: 3 | 7;
  if (trace === 1n) {
    family = 3;
  } else if (trace === -1n) {
    family = 7;
  } else {
    throw new RangeError('The cyclic A1^3 center requires split or norm-one Frobenius');
  }
  const label = parameter.unipotentClass.label;
  if (label === '11,11,11') {
    return Object.freeze([family, 0] as const);
  }
  if (label === '2,2,2') {
    return Object.freeze([family, 1] as const);
  }
  throw new RangeError('Select the identity or regular cyclic A1^3 unipotent label');
}

/** The supported Jordan classes use the same full eight-column Fourier transform. */
abstract class TrialityUnipotentRow<Parameter extends TrialitySuppliedJordanClass> {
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
    if (
      !(parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass) ||
      parameter.coset !== input
    ) {
      throw new RangeError('Select an owned triality Jordan class');
    }
    this.publishedClass = publishedColumn(parameter);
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
    const principal = principalValues(parameter);
    const row = trialityFourier()[index];
    const uniform = principal.reduce(
      (sum, v, i) => add(sum, scale(v, row[i])),
      new RationalLaurentPolynomial(0),
    );
    let cuspidal = LaurentPolynomial.of(0);
    // The full norm is exhausted on [2,3/4] at odd q or on u6/u7 at even q.
    // Those semisimple centralizers have rank-four root systems. The certified
    // cyclic A1^3, cubic-center A1 and A2 strata have smaller rank and are disjoint.
    if (
      parameter instanceof TrialityInvolutionClass &&
      parameter.normalizedSquareProduct !== undefined
    ) {
      cuspidal = q.pow(2).mul(parameter.normalizedSquareProduct);
    }
    const nonuniform = scale(new RationalLaurentPolynomial(cuspidal), row[7]);
    this.coset = input;
    this.character = chars[index];
    this.characterIndex = index;
    this.parameter = parameter;
    this.uniformValue = uniform;
    this.nonuniformAlmostCharacter = cuspidal;
    this.nonuniformValue = nonuniform;
    this.value = add(uniform, nonuniform);
    Object.freeze(this);
  }

  /** Class availability is kept separate from a genuine zero irreducible value. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.parameter.conditions;
  }

  /** Validate class availability even when the row polynomial vanishes. */
  protected evaluate(
    options: Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'eigenvalues'>,
  ): bigint {
    const { q: field } = validatedEigenvalues(this.parameter.coordinates, this.conditions, options);
    return this.value.evaluate(field).toBigInt();
  }
}

/** An ambient triality unipotent irreducible on a certified marked Jordan class. */
export class TrialityJordanUnipotentValue<
  Parameter extends TrialitySuppliedJordanClass = TrialitySuppliedJordanClass,
> extends TrialityUnipotentRow<Parameter> {
  /** Select a native unipotent name or zero-based index, keeping the supplied rational mark.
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

/** Evaluate any of the eight unipotent rows on an involution, cyclic A1^3, cubic-center A1 or A2 class.
 * @throws RangeError for an unknown row, incompatible owner or unsupported class. */
export function trialityJordanUnipotentValue<Parameter extends TrialitySuppliedJordanClass>(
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
