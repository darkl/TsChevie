import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { bigInverse, toBig, type BigMatrix, type Matrix } from '../../../../algebra/Matrix.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  ss,
  type SemisimpleElement,
} from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { finiteField } from '../../../FiniteField.js';
import { projectiveLinearClassDomain } from '../../GeneralLinearClassFrame.js';
import {
  generalLinearClassParameter,
  generalLinearOrder,
  linearOrbitCounter,
  linearPrimaryProfiles,
} from '../../GeneralLinearClasses.js';
import { divisors } from '../DeterminantCounts.js';
import { realizableProfiles } from '../PrimaryCounting.js';
import {
  scalarFixedProfileCounter,
  projectiveRegularTotal,
  projectiveJordanTotal,
} from './ScalarOrbitCounts.js';
import {
  projectiveTorusFormula,
  type ProjectiveLinearExpression,
} from './ProjectiveExpressions.js';
import { projectiveFamily, type ProjectiveRecordContext } from './ProjectiveClassRecords.js';
import type {
  ProjectiveLinearFamily,
  ProjectiveLinearClassProfile,
  ProjectiveLinearClassInfo,
  ProjectiveLinearJordanInfo,
  ProjectiveLinearCount,
  ProjectiveLinearParameter,
  NumericProjectiveLinearFamily,
} from './ProjectiveLinearTypes.js';

/** Shared lattice, lazy profile iteration and symbolic scalar quotient for the two public scopes. */
export abstract class ProjectiveCatalogBase<
  S extends boolean,
  Info extends ProjectiveLinearFamily<S>,
> {
  /** Original projective datum, retaining both integral lattices. */
  readonly group: RootDatum;
  /** Original identity Frobenius coset in the supplied root frame. */
  readonly coset: RootDatumCoset;
  /** Projective lattice rank n−1. */
  readonly rank: number;
  /** Natural dimension n of a linear lift. */
  readonly dimension: number;
  /**
   * Characters lambda_i/lambda_n in the original lattice, with final row zero.
   * The lower-numbered endpoint of the simple-root chain fixes its orientation.
   */
  readonly weightFrame: Matrix;
  readonly #context: ProjectiveRecordContext;
  readonly #scope: 'regular' | 'all';
  #order?: LaurentPolynomial;
  #count?: ProjectiveLinearCount;
  #inverse?: BigMatrix;

  /** Certify and retain one projective frame for either class scope. */
  protected constructor(input: RootDatum | RootDatumCoset, scope: 'regular' | 'all') {
    const frame = projectiveLinearClassDomain(input);
    this.group = frame.group;
    this.coset = frame.coset;
    this.rank = this.group.rank;
    this.dimension = this.rank + 1;
    this.weightFrame = frame.weights;
    this.#scope = scope;
    this.#context = {
      ...frame,
      dimension: this.dimension,
      fixed: scalarFixedProfileCounter(),
      orbits: linearOrbitCounter(1),
      point: (phases: readonly Rational[]): SemisimpleElement => this.#point(phases),
    };
  }

  /** Order of PGL_n(q), including the defining-characteristic factor. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= generalLinearOrder(this.dimension).divExact(q.sub(1)));
  }

  /** Closed Burnside count for this scope, computed without visiting the profiles. */
  get classCountFormula(): ProjectiveLinearCount {
    if (this.#count === undefined) {
      if (this.#scope === 'regular') {
        this.#count = projectiveRegularTotal(this.dimension);
      } else {
        this.#count = projectiveJordanTotal(this.dimension);
      }
    }
    return this.#count;
  }

  /**
   * Count individual rational projective classes in this scope.
   * @throws RangeError for an invalid finite field size.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(fieldSize).toBigInt();
  }

  /** Stream symbolic primary profiles and decorated scalar strata, including absent small-field families. */
  get classTypes(): Iterable<Info, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<Info, void, undefined> {
    for (const primary of linearPrimaryProfiles(
      this.dimension,
      undefined,
      this.#scope === 'regular',
    )) {
      for (const scalarOrder of divisors(this.dimension)) {
        yield this.record(Object.freeze({ primary, scalarOrder }));
      }
    }
  }

  /**
   * Form the exact projective torus sum on this regular or mixed Jordan family.
   * Theta exponents use the original X basis, so they are trivial on scalars in GL.
   * Equal projected lift arguments combine their Green contributions once.
   * @throws RangeError for invalid profiles, words or exceeded maximumTerms (default 100,000).
   * @example
   * const catalog = projectiveLinearClassTypes(rootdatum('pgl',2));
   * catalog.expression([], {primary:[{degree:1,partition:[1]},{degree:1,partition:[1]}],scalarOrder:2}).terms.length; // 2
   */
  expression(
    word: readonly number[],
    profile: ProjectiveLinearClassProfile,
    maximumTerms?: number,
  ): ProjectiveLinearExpression<Info> {
    return projectiveTorusFormula(
      this.coset,
      word,
      this.record(this.normalize(profile)),
      maximumTerms,
    );
  }

  protected abstract record(profile: ProjectiveLinearClassProfile): Info;

  protected normalize(input: ProjectiveLinearClassProfile): ProjectiveLinearClassProfile {
    const primary = generalLinearClassParameter(this.dimension, input.primary);
    if (
      this.#scope === 'regular' &&
      primary.some((p) => p.partition.length !== 1 || p.partition[0] !== 1)
    ) {
      throw new RangeError('A regular semisimple projective class requires partition [1]');
    }
    const scalarOrder = input.scalarOrder;
    if (
      !Number.isSafeInteger(scalarOrder) ||
      scalarOrder < 1 ||
      this.dimension % scalarOrder !== 0
    ) {
      throw new RangeError('A rational scalar stabilizer order must be a positive divisor of n');
    }
    return Object.freeze({ primary, scalarOrder });
  }

  protected regularFamily(profile: ProjectiveLinearClassProfile): ProjectiveLinearClassInfo {
    return projectiveFamily(this.#context, profile, 'regular');
  }

  protected jordanFamily(profile: ProjectiveLinearClassProfile): ProjectiveLinearJordanInfo {
    return projectiveFamily(this.#context, profile, 'all');
  }

  #point(phases: readonly Rational[]): SemisimpleElement {
    if (this.rank === 0) {
      return ss(this.group);
    }
    const inverse = (this.#inverse ??= bigInverse(toBig(this.weightFrame.slice(0, -1))));
    return ss(
      this.group,
      phases.slice(0, -1).map((p) => p.sub(phases[phases.length - 1])),
    ).pullback(inverse);
  }

  /**
   * Stream positive-multiplicity families, preserving primary order and exact individual sizes.
   * Validates q immediately and keeps marks lazy during iteration.
   * @throws RangeError for an invalid finite field size.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericProjectiveLinearFamily<S>, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericProjectiveLinearFamily<S>, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: info.isSemisimple,
        fieldSize,
        classMultiplicity,
        get parameter(): ProjectiveLinearParameter {
          return info.parameter;
        },
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    }
  }
}
