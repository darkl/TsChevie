import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { finiteField } from '../../../FiniteField.js';
import {
  projectiveProfiles,
  normalizedProjectiveProfile,
  projectiveScopeCount,
  numericProjectiveFamilies,
} from './ProjectiveCatalogOperations.js';
import { unitaryOrderProduct } from '../../../type-a/TypeAProducts.js';
import { projectiveUnitaryClassDomain } from '../../GeneralLinearClassFrame.js';
import { linearOrbitCounter } from '../../GeneralLinearClasses.js';
import { scalarFixedProfileCounter } from './ScalarOrbitCounts.js';
import {
  projectiveUnitaryTorusFormula,
  type ProjectiveUnitaryExpression,
} from './ProjectiveExpressions.js';
import { projectivePointFactory } from './ProjectiveClassRecords.js';
import {
  projectiveUnitaryFamily,
  type ProjectiveUnitaryContext,
} from './ProjectiveUnitaryRecords.js';
import type {
  ProjectiveUnitaryFamily,
  ProjectiveUnitaryClassProfile,
  ProjectiveUnitaryClassInfo,
  ProjectiveUnitaryJordanInfo,
  ProjectiveUnitaryCount,
  ProjectiveUnitaryParameter,
  NumericProjectiveUnitaryFamily,
} from './ProjectiveUnitaryTypes.js';

/** Shared original-lattice frame, lazy profile stream and norm-one quotient for both PGU scopes. */
export abstract class ProjectiveUnitaryBase<
  S extends boolean,
  Info extends ProjectiveUnitaryFamily<S>,
> {
  /** Caller-owned adjoint datum, with both integral lattices unchanged. */
  readonly group: RootDatum;
  /** Caller-owned unitary Frobenius, including its full ambient action. */
  readonly coset: RootDatumCoset;
  /** Rank n-1 of the original projective lattice. */
  readonly rank: number;
  /** Natural dimension n of a unitary lift. */
  readonly dimension: number;
  /** Character rows lambda_i/lambda_n; the last row is zero. */
  readonly weightFrame: Matrix;
  readonly #context: ProjectiveUnitaryContext;
  readonly #scope: 'regular' | 'all';
  #order?: LaurentPolynomial;
  #count?: ProjectiveUnitaryCount;

  /** Certify the adjoint lattice and its negative reversal modulo common scalars. */
  protected constructor(input: RootDatum | RootDatumCoset, scope: 'regular' | 'all') {
    const frame = projectiveUnitaryClassDomain(input);
    this.group = frame.group;
    this.coset = frame.coset;
    this.rank = this.group.rank;
    this.dimension = this.rank + 1;
    this.weightFrame = frame.weights;
    this.#scope = scope;
    this.#context = {
      ...frame,
      dimension: this.dimension,
      fixed: scalarFixedProfileCounter(-1),
      orbits: linearOrbitCounter(-1),
      point: projectivePointFactory(this.group, this.weightFrame),
      groupOrder: (): LaurentPolynomial => this.groupOrder,
    };
  }

  /** Order of PGU_n(q), including its defining-characteristic factor. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= unitaryOrderProduct(this.dimension)
      .shift((this.dimension * (this.dimension - 1)) / 2)
      .divExact(q.add(1)));
  }

  /** Burnside total over norm-one scalars, computed without visiting the primary profiles. */
  get classCountFormula(): ProjectiveUnitaryCount {
    return (this.#count ??= projectiveScopeCount(this.dimension, this.#scope, -1));
  }

  /**
   * Count individual rational PGU classes in this scope.
   * @throws RangeError unless q is a prime power.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(fieldSize).toBigInt();
  }

  /** Stream symbolic primary profiles and decorated scalar strata, including absent small-field families. */
  get classTypes(): Iterable<Info, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<Info, void, undefined> {
    for (const profile of projectiveProfiles(this.dimension, this.#scope)) {
      yield this.record(profile);
    }
  }

  /**
   * Form the exact PGU torus sum on this regular or mixed Jordan family.
   * Theta exponents use the original X basis and are trivial on norm-one
   * scalars in U. Equal projected lift arguments add their Green contributions.
   * @throws RangeError for invalid profiles, words or exceeded maximumTerms (default 100,000).
   * @example
   * const catalog=projectiveUnitaryClassTypes(rootdatum('psu',3));
   * catalog.expression([0],{primary:[{degree:3,partition:[1]}],scalarOrder:3}).terms.length; // 3
   */
  expression(
    word: readonly number[],
    profile: ProjectiveUnitaryClassProfile,
    maximumTerms?: number,
  ): ProjectiveUnitaryExpression<Info> {
    return projectiveUnitaryTorusFormula(
      this.coset,
      word,
      this.record(this.normalize(profile)),
      maximumTerms,
    );
  }

  protected normalize(input: ProjectiveUnitaryClassProfile): ProjectiveUnitaryClassProfile {
    return normalizedProjectiveProfile(this.dimension, input, this.#scope, 'U');
  }

  protected abstract record(profile: ProjectiveUnitaryClassProfile): Info;

  protected regularFamily(profile: ProjectiveUnitaryClassProfile): ProjectiveUnitaryClassInfo {
    return projectiveUnitaryFamily(this.#context, profile, 'regular');
  }

  protected jordanFamily(profile: ProjectiveUnitaryClassProfile): ProjectiveUnitaryJordanInfo {
    return projectiveUnitaryFamily(this.#context, profile, 'all');
  }

  /**
   * Stream realizable families with exact rational class multiplicities and individual sizes.
   * Marks stay lazy during iteration.
   * @throws RangeError for a field size that is not a prime power.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericProjectiveUnitaryFamily<S>, void, undefined> {
    return numericProjectiveFamilies<S, ProjectiveUnitaryParameter>(
      this.classTypes,
      finiteField(fieldSize, 0).q,
    );
  }
}
