import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import type { ProjectiveScalarStabilizer } from './ProjectiveLinearTypes.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { finiteField } from '../../../FiniteField.js';
import { unitaryOrderProduct } from '../../../type-a/TypeAProducts.js';
import { projectiveUnitaryClassDomain } from '../../GeneralLinearClassFrame.js';
import {
  generalLinearClassParameter,
  linearOrbitCounter,
  linearPrimaryProfiles,
  linearProfileData,
  linearProfileName,
} from '../../GeneralLinearClasses.js';
import { markUnitaryPrimary, unitaryCentralizerOrder } from '../UnitaryClassCatalog.js';
import { unitaryPhases } from '../../symbolic/signed-cycles/TypeACycles.js';
import { orbitConditions } from '../../symbolic/PrimarySpectrum.js';
import { divisors } from '../DeterminantCounts.js';
import { realizableProfiles } from '../PrimaryCounting.js';
import {
  projectiveClassMultiplicity,
  projectiveRegularTotal,
  scalarFixedProfileCounter,
} from './ScalarOrbitCounts.js';
import { projectivePointFactory, projectivePermutationWord } from './ProjectiveClassRecords.js';
import { projectiveSpectrum, projectiveRationalKey } from './ScalarStabilizer.js';
import type {
  ProjectiveUnitaryClassProfile,
  ProjectiveUnitaryClassInfo,
  ProjectiveUnitaryCount,
  ProjectiveUnitaryParameter,
  ProjectiveUnitaryRepresentative,
  ProjectiveUnitarySpecialization,
  NumericProjectiveUnitaryClassInfo,
} from './ProjectiveUnitaryTypes.js';

/**
 * Lazy regular semisimple classes of PGU_n(q), the full fixed-point group
 * of the adjoint unitary datum. The native constructor is rootdatum('psu',n).
 * Spectra are quotiented by one common norm-one scalar, preserving rational labels.
 */
export class ProjectiveUnitaryClassCatalog {
  /** Caller-owned adjoint datum, with both integral lattices unchanged. */
  readonly group: RootDatum;
  /** Caller-owned unitary Frobenius, including its full ambient action. */
  readonly coset: RootDatumCoset;
  /** Rank n-1 of the original projective lattice. */
  readonly rank: number;
  /** Natural dimension n of a unitary lift. */
  readonly dimension: number;
  readonly scope = 'regular' as const;
  /** Character rows lambda_i/lambda_n; the last row is zero. */
  readonly weightFrame: Matrix;
  readonly #chain: readonly number[];
  readonly #point: ReturnType<typeof projectivePointFactory>;
  readonly #fixed = scalarFixedProfileCounter(-1);
  readonly #orbits = linearOrbitCounter(-1);
  #order?: LaurentPolynomial;
  #count?: ProjectiveUnitaryCount;

  /**
   * Certify the adjoint lattice and negative reversal modulo common scalars.
   * PGU1 is trivial; the native psu(2) datum is split and retains its unitary marking conventions.
   * @throws RangeError for another lattice, family or Frobenius action.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    const frame = projectiveUnitaryClassDomain(input);
    this.group = frame.group;
    this.coset = frame.coset;
    this.rank = frame.group.rank;
    this.dimension = this.rank + 1;
    this.weightFrame = frame.weights;
    this.#chain = frame.chain;
    this.#point = projectivePointFactory(this.group, this.weightFrame);
    Object.freeze(this);
  }

  /** Order of PGU_n(q), including its defining-characteristic factor. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= unitaryOrderProduct(this.dimension)
      .shift((this.dimension * (this.dimension - 1)) / 2)
      .divExact(q.add(1)));
  }

  /** Burnside total over norm-one scalars, computed without visiting the primary profiles. */
  get classCountFormula(): ProjectiveUnitaryCount {
    return (this.#count ??= projectiveRegularTotal(this.dimension, -1));
  }

  /**
   * Count individual rational regular semisimple classes at q.
   * @throws RangeError unless q is a prime power.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(fieldSize).toBigInt();
  }

  /** Stream symbolic regular profiles and rational scalar strata, including absent small-field families. */
  get classTypes(): Iterable<ProjectiveUnitaryClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<ProjectiveUnitaryClassInfo, void, undefined> {
    for (const primary of linearPrimaryProfiles(this.dimension, undefined, true)) {
      for (const scalarOrder of divisors(this.dimension)) {
        yield this.#record(Object.freeze({ primary, scalarOrder }));
      }
    }
  }

  /**
   * Select distinct inverse-Frobenius orbits and their exact norm-one scalar stabilizer.
   * Regular semisimple profiles require partition [1] on every primary.
   * @throws RangeError for invalid periods, nonregular partitions, wrong dimension or scalar order.
   */
  classInfo(input: ProjectiveUnitaryClassProfile): ProjectiveUnitaryClassInfo {
    const primary = generalLinearClassParameter(this.dimension, input.primary, 'U');
    if (primary.some((p) => p.partition.length !== 1 || p.partition[0] !== 1)) {
      throw new RangeError('A regular semisimple PGU class requires partition [1]');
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

  // tau=-q cycles the primary phases. Removing the ambient reversal by w0
  // gives the torus action -tauPermutation^(-1) on natural eigenvalues.
  // Concatenation retains the full written wF in the original root indices.
  #transport(profile: ProjectiveUnitaryClassProfile): readonly number[] {
    const permutation: number[] = [];
    let offset = 0;
    for (const p of profile.primary) {
      for (let i = 0; i < p.degree; i++) {
        permutation.push(offset + ((i + 1) % p.degree));
      }
      offset += p.degree;
    }
    const reverse = Array.from({ length: this.dimension }, (_, i) => this.dimension - 1 - i);
    return Object.freeze([
      ...projectivePermutationWord(this.#chain, permutation),
      ...projectivePermutationWord(this.#chain, reverse),
    ]);
  }

  #record(profile: ProjectiveUnitaryClassProfile): ProjectiveUnitaryClassInfo {
    const thisCatalog = this;
    const { primary, scalarOrder } = profile;
    const data = linearProfileData(primary, this.#orbits);
    const conditions = Object.freeze([
      ...data.conditions,
      Object.freeze({ kind: 'rational-scalar-order' as const, order: scalarOrder }),
    ]);
    let parameter: ProjectiveUnitaryParameter | undefined;
    let count: ProjectiveUnitaryCount | undefined;
    let order: LaurentPolynomial | undefined;
    let size: RationalLaurentPolynomial | undefined;
    let word: readonly number[] | undefined;
    const mark = (): ProjectiveUnitaryParameter => {
      if (parameter === undefined) {
        const marked = markUnitaryPrimary({ primary });
        parameter = Object.freeze({
          kind: 'projective-unitary',
          primary: marked.primary,
          scalarOrder,
          conditions: orbitConditions(
            marked.primary.map((p) => unitaryPhases(p.element, p.degree)),
          ),
        });
      }
      return parameter;
    };
    const spectrum = (options: ProjectiveUnitarySpecialization) =>
      projectiveSpectrum(mark(), options, -1);
    const info: ProjectiveUnitaryClassInfo = Object.freeze({
      name: linearProfileName(primary) + ' / C' + scalarOrder,
      profile,
      conditions,
      isSemisimple: true as const,
      get parameter(): ProjectiveUnitaryParameter {
        return mark();
      },
      get classMultiplicity(): ProjectiveUnitaryCount {
        return (count ??= projectiveClassMultiplicity(
          primary,
          scalarOrder,
          thisCatalog.#fixed,
          -1,
        ));
      },
      get centralizerOrder(): LaurentPolynomial {
        return (order ??= unitaryCentralizerOrder({ primary }).divExact(q.add(1)).mul(scalarOrder));
      },
      get classSize(): RationalLaurentPolynomial {
        return (size ??= new RationalLaurentPolynomial(
          thisCatalog.groupOrder.mul(q.add(1)).divExact(unitaryCentralizerOrder({ primary })),
          scalarOrder,
        ));
      },
      classExists(fieldSize: number | bigint): boolean {
        return info.classMultiplicity.evaluate(fieldSize).toBigInt() > 0n;
      },
      representative(options: ProjectiveUnitarySpecialization): SemisimpleElement {
        return thisCatalog.#point(spectrum(options).phases);
      },
      scalarStabilizer(options: ProjectiveUnitarySpecialization): ProjectiveScalarStabilizer {
        return spectrum(options).stabilizer;
      },
      rationalRepresentative(
        options: ProjectiveUnitarySpecialization,
      ): ProjectiveUnitaryRepresentative {
        const { fieldSize, phases, stabilizer } = spectrum(options);
        word ??= thisCatalog.#transport(profile);
        return Object.freeze({
          group: thisCatalog.group,
          fieldSize,
          element: thisCatalog.#point(phases),
          frobeniusWord: word,
          connectedCentralizer: subspets(thisCatalog.coset, [], word),
          scalarStabilizer: stabilizer,
          rationalKey: projectiveRationalKey(phases, fieldSize, undefined, -1),
          centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
          classSize: info.classSize.evaluate(fieldSize).toBigInt(),
        });
      },
    });
    return info;
  }

  /**
   * Stream realizable regular families with exact rational class multiplicities and individual sizes.
   * @throws RangeError for a field size that is not a prime power.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericProjectiveUnitaryClassInfo, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericProjectiveUnitaryClassInfo, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: true as const,
        fieldSize,
        classMultiplicity,
        get parameter(): ProjectiveUnitaryParameter {
          return info.parameter;
        },
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    }
  }
}

/**
 * Build the q-free regular class catalog in the original adjoint unitary lattice.
 * The native psu root datum has full fixed-point group PGU, preserving its diagonal quotient.
 * @throws RangeError for an incompatible root datum or Frobenius.
 * @example projectiveUnitaryClassTypes(rootdatum('psu',3)).classCount(2); // 3n
 */
export function projectiveUnitaryClassTypes(
  input: RootDatum | RootDatumCoset,
): ProjectiveUnitaryClassCatalog {
  return new ProjectiveUnitaryClassCatalog(input);
}
