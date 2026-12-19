import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { smithNormalForm } from '../../../../algebra/IntegerLattice.js';
import { LaurentPolynomial, q } from '../../../../algebra/LaurentPolynomial.js';
import {
  bigMultiply,
  equalMatrices,
  identity,
  multiply,
  toBig,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { integer } from '../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { specializeExpressionTerms } from '../../symbolic/EigenvalueSpecialization.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { thetaExpression } from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
} from '../../symbolic/ExpressionTypes.js';
import type {
  SpecializedTrialityToralCharacter,
  TrialitySuppliedJordanClass,
} from './TrialityToralTypes.js';
import { TrialityInvolutionClass } from './involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from './TrialityJordanClass.js';
import {
  trialityJordanContributions,
  type TrialityJordanContribution,
} from './TrialityJordanContributions.js';
import {
  ownedTrialityTorus,
  trialityDomainInput,
  trialityWeylActions,
} from './TrialityToralDomain.js';

/** A formal character in the source torus's original integral X lattice. */
export interface TrialityRegularTorusCharacter {
  readonly torus: RootDatumSubcoset;
  readonly name: string;
}

/** A nonidentity rational-normalizer action that must not fix the character modulo qF−I. */
export interface TrialityRegularCharacterCondition {
  readonly kind: 'not-fixed';
  readonly action: Matrix;
}

/**
 * Actual regular toral irreducibles on the supplied certified triality Jordan stratum.
 * The full relation matrix qF_T−I is retained: its four exponents are not assumed independent.
 * Deligne–Lusztig orthogonality gives an irreducible when its rational Weyl stabilizer is trivial;
 * specialization checks that separate character condition before evaluating the formula.
 */
export class TrialityRegularTorusCharacterExpression<
  Parameter extends TrialitySuppliedJordanClass = TrialityJordanClass,
> {
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialityRegularTorusCharacter;
  readonly parameter: Parameter;
  readonly degree: LaurentPolynomial;
  /** Sign converting R_T(theta) to the positive-degree irreducible. */
  readonly sign: 1 | -1;
  /** Relation rows qF_T−I in the caller's integral character lattice. */
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  /** Nonregular parameters are excluded independently of class existence and zero values. */
  readonly characterConditions: readonly TrialityRegularCharacterCondition[];
  /** One term per rational connected transport, even when Green coefficients coincide. */
  readonly contributions: readonly TrialityJordanContribution[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];

  /** Construct a q-symbolic ordinary row on a marked rational Jordan class.
   * @throws RangeError for an incompatible owner, non-torus input, or uncertified connected data. */
  constructor(
    input: RootDatumCoset,
    character: TrialityRegularTorusCharacter,
    parameter: Parameter,
  ) {
    trialityDomainInput(input);
    ownedTrialityTorus(input, character.torus);
    if (
      !(parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass) ||
      parameter.coset !== input
    ) {
      throw new RangeError('Select a Jordan class of this exact triality owner');
    }
    if (typeof character.name !== 'string' || !/^[_\p{L}][_\p{L}\p{N}]*$/u.test(character.name)) {
      throw new RangeError('Select a formal torus-character identifier');
    }
    const T = character.torus;
    const modulus = characteristicPolynomial(T.F);
    let quotient = modulus;
    let rank = 0;
    while (quotient.evaluate(1).equals(0)) {
      quotient = quotient.divExact(q.sub(1));
      rank++;
    }
    let sign: 1 | -1 = 1;
    if (rank % 2 !== 0) {
      sign = -1;
    }
    const normalizer = trialityWeylActions(input.W).filter(
      (A) => equalMatrices(multiply(T.F, A), multiply(A, T.F)) && !equalMatrices(A, identity(4)),
    );
    this.coset = input;
    this.torus = T;
    this.character = Object.freeze({ ...character });
    this.parameter = parameter;
    this.degree = connectedOrderPolynomial(input).shift(-input.W.N).divExact(modulus);
    this.sign = sign;
    this.characterRelations = Object.freeze(
      T.F.map((row, i) => Object.freeze(row.map((x, j) => q.mul(x).sub(i === j ? 1 : 0)))),
    );
    this.characterConditions = Object.freeze(
      normalizer.map((action) => Object.freeze({ kind: 'not-fixed' as const, action })),
    );
    this.contributions = trialityJordanContributions(T, parameter);
    this.terms = Object.freeze(
      this.contributions.map((c) =>
        Object.freeze({
          coefficient: c.coefficient.mul(sign),
          theta: thetaExpression(c.point.map((x) => x.expression)),
        }),
      ),
    );
    Object.freeze(this);
  }

  /** Class availability conditions, independent of the separate regular-character domain. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.parameter.conditions;
  }

  /** Evaluate after checking the complete class stratum and the character stabilizer.
   * character supplies four integral weights in the original X basis, modulo characterRelations.
   * @throws RangeError for an unavailable class, nonregular character, or incompatible field. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialityToralCharacter {
    const { q: fieldSize, values } = validatedEigenvalues(
      this.parameter.coordinates,
      this.conditions,
      options,
    );
    if (options.character?.length !== 4) {
      throw new RangeError('A regular torus character needs four original X exponents');
    }
    const character = options.character.map(integer);
    const smith = smithNormalForm(
      this.characterRelations.map((row) => row.map((p) => p.evaluate(fieldSize).toBigInt())),
    );
    for (const condition of this.characterConditions) {
      const difference = bigMultiply([character], toBig(condition.action))[0].map(
        (x, i) => x - character[i],
      );
      const image = bigMultiply([difference], smith.right)[0];
      if (image.every((x, i) => x % smith.diagonal[i][i] === 0n)) {
        throw new RangeError('An ordinary toral irreducible requires a regular character');
      }
    }
    const result = specializeExpressionTerms(
      fieldSize,
      values,
      symbolicConstant(1).expression,
      4,
      this.terms,
      character,
    );
    return Object.freeze({ fieldSize: result.fieldSize, value: result.value, terms: result.terms });
  }
}

/** Evaluate a positive-degree regular toral irreducible on a marked triality Jordan class.
 * @throws RangeError outside the documented class or regular-character domain. */
export function trialityRegularTorusCharacterExpression<
  Parameter extends TrialitySuppliedJordanClass,
>(
  input: RootDatumCoset,
  character: TrialityRegularTorusCharacter,
  parameter: Parameter,
): TrialityRegularTorusCharacterExpression<Parameter> {
  return new TrialityRegularTorusCharacterExpression<Parameter>(input, character, parameter);
}
