import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { bigInverse, toBig, type BigMatrix, type Matrix } from '../../../../algebra/Matrix.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import {
  ss,
  type SemisimpleElement,
} from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { finiteField } from '../../../FiniteField.js';
import { projectiveLinearClassDomain } from '../../GeneralLinearClassFrame.js';
import {
  generalLinearClassParameter,
  generalLinearCentralizerOrder,
  generalLinearOrder,
  linearOrbitCounter,
  linearPrimaryProfiles,
  linearProfileData,
  linearProfileName,
} from '../../GeneralLinearClasses.js';
import { divisors } from '../DeterminantCounts.js';
import { realizableProfiles } from '../PrimaryCounting.js';
import {
  scalarFixedProfileCounter,
  projectiveClassMultiplicity,
  projectiveRegularTotal,
} from './ScalarOrbitCounts.js';
import {
  projectiveParameter,
  projectiveRationalKey,
  projectiveSpectrum,
} from './ScalarStabilizer.js';
import type {
  ProjectiveLinearClassProfile,
  ProjectiveLinearClassInfo,
  ProjectiveLinearCount,
  ProjectiveLinearParameter,
  ProjectiveLinearFrame,
  ProjectiveLinearSpecialization,
  ProjectiveLinearRepresentative,
  ProjectiveScalarStabilizer,
  NumericProjectiveLinearClassInfo,
} from './ProjectiveLinearTypes.js';

/**
 * Lazy rational regular semisimple classes of split PGL_n.
 * GL primary profiles are stratified by their F_q-scalar stabilizer and
 * quotiented once by the common scalar action. A geometric component
 * group can be larger than this rational subgroup.
 */
export class ProjectiveLinearClassCatalog {
  /** Original projective datum with its integral character and cocharacter lattices. */
  readonly group: RootDatum;
  /** Original identity Frobenius coset, including a supplied root ordering. */
  readonly coset: RootDatumCoset;
  /** Ambient projective lattice rank n−1. */
  readonly rank: number;
  /** Natural dimension n of a linear lift. */
  readonly dimension: number;
  readonly scope = 'regular' as const;
  /**
   * Characters lambda_i/lambda_n in the original lattice, with final row zero.
   * The lower-numbered endpoint of the simple-root chain fixes its orientation.
   */
  readonly weightFrame: Matrix;
  readonly #frame: ProjectiveLinearFrame;
  readonly #fixed = scalarFixedProfileCounter();
  readonly #orbits = linearOrbitCounter(1);
  #order?: LaurentPolynomial;
  #count?: ProjectiveLinearCount;
  #inverse?: BigMatrix;

  /**
   * Certify the split adjoint type-A lattice and retain the original frame.
   * @throws RangeError for another isogeny, family, central torus or nonidentity Frobenius.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    const frame = projectiveLinearClassDomain(input);
    this.#frame = frame;
    this.group = frame.group;
    this.coset = frame.coset;
    this.rank = this.group.rank;
    this.dimension = this.rank + 1;
    this.weightFrame = frame.weights;
    Object.freeze(this);
  }

  /** Order of PGL_n(q), including the defining-characteristic factor. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= generalLinearOrder(this.dimension).divExact(q.sub(1)));
  }

  /** Burnside count of all regular semisimple rational classes, without visiting profiles. */
  get classCountFormula(): ProjectiveLinearCount {
    return (this.#count ??= projectiveRegularTotal(this.dimension));
  }

  /**
   * Count rational regular semisimple classes at a prime-power field size.
   * @throws RangeError for an invalid finite field size.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(fieldSize).toBigInt();
  }

  /**
   * Stream regular primary profiles and scalar strata, including absent small-field families.
   * Scalar orders run through the divisors of n. Counts and marks are lazy.
   */
  get classTypes(): Iterable<ProjectiveLinearClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<ProjectiveLinearClassInfo, void, undefined> {
    for (const primary of linearPrimaryProfiles(this.dimension, undefined, true)) {
      for (const scalarOrder of divisors(this.dimension)) {
        yield this.#record(Object.freeze({ primary, scalarOrder }));
      }
    }
  }

  /**
   * Select a primary profile and its exact base-field scalar stabilizer order.
   * Repeated degrees denote distinct irreducibles. Use classExists(q) before
   * interpreting sizes at a field where the chosen stratum could be absent.
   * @throws RangeError for nonregular partitions, wrong dimension or a scalar order not dividing n.
   */
  classInfo(input: ProjectiveLinearClassProfile): ProjectiveLinearClassInfo {
    const primary = generalLinearClassParameter(this.dimension, input.primary);
    if (primary.some((p) => p.partition.length !== 1 || p.partition[0] !== 1)) {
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
    return this.#record(Object.freeze({ primary, scalarOrder }));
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

  #record(profile: ProjectiveLinearClassProfile): ProjectiveLinearClassInfo {
    const catalog = this;
    const { primary, scalarOrder } = profile;
    const data = linearProfileData(primary, this.#orbits);
    const conditions = Object.freeze([
      ...data.conditions,
      Object.freeze({ kind: 'rational-scalar-order' as const, order: scalarOrder }),
    ]);
    let count: ProjectiveLinearCount | undefined;
    let parameter: ProjectiveLinearParameter | undefined;
    let centralizer: LaurentPolynomial | undefined;
    let size: RationalLaurentPolynomial | undefined;

    const mark = (): ProjectiveLinearParameter => (parameter ??= projectiveParameter(profile));
    const spectrum = (options: ProjectiveLinearSpecialization) =>
      projectiveSpectrum(mark(), options);
    const info: ProjectiveLinearClassInfo = Object.freeze({
      name: linearProfileName(primary) + ' / C' + scalarOrder,
      profile,
      conditions,
      isSemisimple: true as const,
      get parameter(): ProjectiveLinearParameter {
        return mark();
      },
      get classMultiplicity(): ProjectiveLinearCount {
        return (count ??= projectiveClassMultiplicity(primary, scalarOrder, catalog.#fixed));
      },
      get centralizerOrder(): LaurentPolynomial {
        return (centralizer ??= generalLinearCentralizerOrder(primary)
          .divExact(q.sub(1))
          .mul(scalarOrder));
      },
      get classSize(): RationalLaurentPolynomial {
        return (size ??= new RationalLaurentPolynomial(
          generalLinearOrder(catalog.dimension).divExact(generalLinearCentralizerOrder(primary)),
          scalarOrder,
        ));
      },
      classExists(fieldSize: number | bigint): boolean {
        return info.classMultiplicity.evaluate(fieldSize).toBigInt() > 0n;
      },
      representative(options: ProjectiveLinearSpecialization): SemisimpleElement {
        return catalog.#point(spectrum(options).phases);
      },
      scalarStabilizer(options: ProjectiveLinearSpecialization): ProjectiveScalarStabilizer {
        return spectrum(options).stabilizer;
      },
      rationalRepresentative(
        options: ProjectiveLinearSpecialization,
      ): ProjectiveLinearRepresentative {
        const { fieldSize, phases, stabilizer } = spectrum(options);
        const word: number[] = [];
        let offset = 0;
        for (const { degree } of primary) {
          word.push(...catalog.#frame.chain.slice(offset, offset + degree - 1));
          offset += degree;
        }
        const frobeniusWord = Object.freeze(word);
        return Object.freeze({
          group: catalog.group,
          fieldSize,
          element: catalog.#point(phases),
          frobeniusWord,
          connectedCentralizer: subspets(catalog.coset, [], frobeniusWord),
          scalarStabilizer: stabilizer,
          rationalKey: projectiveRationalKey(phases, fieldSize),
          centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
          classSize: info.classSize.evaluate(fieldSize).toBigInt(),
        });
      },
    });
    return info;
  }

  /**
   * Stream positive-multiplicity scalar strata with exact counts and individual sizes.
   * Validates q immediately. Iteration retains primary order and never enumerates eigenvalues.
   * @throws RangeError for an invalid finite field size.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericProjectiveLinearClassInfo, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericProjectiveLinearClassInfo, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: true as const,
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

/**
 * Build the q-free regular semisimple catalog of a split PGL_n datum.
 * Profiles and base-field scalar stabilizers keep distinct rational classes
 * even when their geometric projective spectra agree.
 * @throws RangeError for an incompatible lattice or Frobenius.
 * @example projectiveLinearClassTypes(rootdatum('pgl', 3)).classCount(4); // 15n
 */
export function projectiveLinearClassTypes(
  input: RootDatum | RootDatumCoset,
): ProjectiveLinearClassCatalog {
  return new ProjectiveLinearClassCatalog(input);
}
