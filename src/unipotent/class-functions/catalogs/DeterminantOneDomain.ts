import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { bigInverse, toBig, type BigMatrix, type Matrix } from '../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import {
  ss,
  type SemisimpleElement,
} from '../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { finiteField } from '../../FiniteField.js';
import type { GeneralLinearClassType, GeneralLinearPrimaryType } from '../DeligneLusztigTypes.js';
import {
  generalLinearClassParameter,
  linearOrbitCounter,
  linearPrimaryProfiles,
  linearProfileData,
  linearProfileName,
} from '../GeneralLinearClasses.js';
import { validatedEigenvalues } from '../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../symbolic/EigenvalueSpecialization.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition, SymbolicElement } from '../symbolic/SymbolicElementTypes.js';
import { determinantOneMultiplicity, type DeterminantCount } from './DeterminantCounts.js';
import { realizableProfiles } from './PrimaryCounting.js';
import { primaryBlockSize } from './PrimaryProfiles.js';

/** One degree and partition for each distinct rational eigenvalue orbit. */
export interface LinearProfile {
  readonly primary: GeneralLinearClassType;
}

/** The available orbit count precedes the global determinant test. */
export interface LinearOrbitSupply {
  readonly kind: 'orbit-capacity';
  readonly degree: number;
  readonly required: number;
  readonly available: RationalLaurentPolynomial;
}

/** One variable per orbit, with the product of all eigenvalues constrained to one. */
export interface DeterminantParameter {
  /** Canonical marks, one eigenvalue representative per exact Frobenius orbit. */
  readonly primary: readonly (GeneralLinearPrimaryType & { readonly element: SymbolicElement })[];
  /** Product of the eigenvalues across every orbit with its Jordan multiplicity. */
  readonly determinant: EigenvalueExpression;
  /** Exact periods, pairwise disjointness and the determinant equation. */
  readonly conditions: readonly SymbolicClassCondition[];
}

/**
 * Choose a prime-power field size and exact multiplicative phases in Q/Z.
 * An eigenvalue mark r means exp(2πir). Keys are the variable names in parameter.primary.
 */
export type SpectrumSpecialization = Pick<
  DeligneLusztigExpressionSpecialization,
  'fieldSize' | 'eigenvalues'
>;

interface MarkedSpectrum<P> {
  readonly parameter: P;
  readonly orbits: readonly (readonly SymbolicElement[])[];
}

/** Data distinguishing x ↦ x^q on GL from x ↦ x^(−q) on U. */
export interface DeterminantForm<P extends DeterminantParameter> {
  readonly sign: 1 | -1;
  readonly coset: RootDatumCoset;
  readonly frame: { readonly weights: Matrix };
  orderProduct(n: number): LaurentPolynomial;
  mark(profile: LinearProfile): MarkedSpectrum<P>;
  centralizer(profile: LinearProfile): LaurentPolynomial;
}

/** Shared determinant projection and transport from natural weights into the original lattice. */
export abstract class DeterminantOneDomain<P extends DeterminantParameter> {
  /** The supplied determinant-one root datum and its full Frobenius action. */
  readonly coset: RootDatumCoset;
  /** Original character and cocharacter lattices. */
  readonly group: RootDatum;
  /** Lattice rank n−1. */
  readonly rank: number;
  /** Natural dimension n. */
  readonly dimension: number;
  /** Ordered natural weights in the original character lattice, with sum zero. */
  readonly weightFrame: Matrix;
  readonly #countOrbits: ReturnType<typeof linearOrbitCounter>;
  readonly #form: DeterminantForm<P>;
  #inverse?: BigMatrix;
  #order?: LaurentPolynomial;
  #total?: DeterminantCount;
  readonly #totalFormula: (n: number) => DeterminantCount;

  /** Retain the supplied frame and a closed count for this catalog's scope. */
  protected constructor(form: DeterminantForm<P>, totalFormula: (n: number) => DeterminantCount) {
    this.#form = form;
    this.#countOrbits = linearOrbitCounter(form.sign);
    this.#totalFormula = totalFormula;
    this.weightFrame = form.frame.weights;
    this.coset = form.coset;
    this.group = form.coset.W;
    this.rank = this.group.rank;
    this.dimension = this.rank + 1;
  }

  /** Group order over F_q, including the defining-characteristic part. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= this.#form
      .orderProduct(this.dimension)
      .divExact(q.sub(this.#form.sign))
      .shift((this.dimension * this.rank) / 2));
  }

  /**
   * Symbolic count for the catalog's scope. Terms retain their divisibility
   * conditions on q−1 or q+1 and are computed without traversing classTypes.
   */
  get classCountFormula(): DeterminantCount {
    return (this.#total ??= this.#totalFormula(this.dimension));
  }

  /**
   * Count individual rational classes in this catalog's scope at the prime power q.
   * This sums all realizable profiles, including their relative determinant labels.
   * @throws RangeError for an invalid finite field size.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(fieldSize).toBigInt();
  }

  /** Select determinant-one classes in the full group before any rational splitting. */
  protected family(primary: GeneralLinearClassType) {
    const { profile, conditions, pools } = linearProfileData(primary, this.#countOrbits);
    const catalog = this;
    const form = this.#form;
    let marked: MarkedSpectrum<P> | undefined;
    let filtered: DeterminantCount | undefined;
    let order: LaurentPolynomial | undefined;
    let kernel: LaurentPolynomial | undefined;
    let size: LaurentPolynomial | undefined;

    function projection(): DeterminantCount {
      return (filtered ??= determinantOneMultiplicity(form.sign, catalog.dimension, pools));
    }

    return {
      name: linearProfileName(primary),
      profile,
      conditions,
      get determinantOneMultiplicity(): DeterminantCount {
        return projection();
      },
      classExists(fieldSize: number | bigint): boolean {
        return projection().evaluate(fieldSize).toBigInt() > 0n;
      },
      get parameter(): P {
        return (marked ??= form.mark(profile)).parameter;
      },
      get centralizerInAmbient(): LaurentPolynomial {
        return (order ??= form.centralizer(profile));
      },
      get reducedCentralizerOrder(): LaurentPolynomial {
        return (kernel ??= this.centralizerInAmbient.divExact(q.sub(form.sign)));
      },
      get sizeInAmbient(): LaurentPolynomial {
        return (size ??= catalog.groupOrder.divExact(this.reducedCentralizerOrder));
      },
      semisimplePart(options: SpectrumSpecialization): SemisimpleElement {
        const { orbits, parameter } = (marked ??= form.mark(profile));
        const elements = parameter.primary.map((block) => block.element);
        const { q: fieldSize, values } = validatedEigenvalues(
          elements,
          parameter.conditions,
          options,
        );
        // Each eigenvalue occurs once per dimension of its Jordan space.
        // The first n−1 weights form a basis. The last value follows
        // from the global determinant equation without choosing a root.
        const phases = orbits.flatMap((orbit, i) => {
          const copies = primaryBlockSize(primary[i]);
          return orbit.flatMap((element) => {
            const phase = eigenvaluePhase(element.expression, fieldSize, values);
            return Array.from({ length: copies }, () => phase);
          });
        });
        const inverse = (catalog.#inverse ??= bigInverse(toBig(catalog.weightFrame.slice(0, -1))));
        return ss(catalog.group, phases.slice(0, -1)).pullback(inverse);
      },
    };
  }
}

/** A family of regular semisimple classes of a determinant-one group. */
export interface RegularClassInfo<P> {
  /** Canonical primary profile label. */
  readonly name: string;
  /** One Jordan partition per distinct orbit. Regular semisimple profiles use [1]. */
  readonly profile: LinearProfile;
  readonly isSemisimple: true;
  /** Formal eigenvalue marks with the global determinant-one equation. */
  readonly parameter: P;
  /**
   * Individual eigenvalue-orbit supplies, before the determinant restriction.
   * parameter.conditions also includes the global determinant equation.
   * classExists(q) tests availability with that equation imposed.
   */
  readonly conditions: readonly LinearOrbitSupply[];
  /** Number of distinct classes after the determinant restriction. */
  readonly classMultiplicity: DeterminantCount;
  /** Order of the determinant-one centralizing torus. */
  readonly centralizerOrder: LaurentPolynomial;
  /** Number of elements in an individual class. */
  readonly classSize: LaurentPolynomial;
  /**
   * Test whether this profile admits a determinant-one marking over the given field.
   * @throws RangeError for an invalid finite field size.
   */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Place the marked spectrum in the original diagonal torus. Its Weyl orbit
   * is Frobenius stable and the point itself can require an extension field.
   * Validates exact orbit periods, disjointness and determinant one.
   * @throws RangeError for invalid fields, norms, periods, collisions or determinant.
   */
  representative(options: SpectrumSpecialization): SemisimpleElement;
}

/** One positive-multiplicity family with cardinalities evaluated at q. */
export interface NumericRegularClassInfo<P>
  extends Pick<RegularClassInfo<P>, 'name' | 'profile' | 'parameter' | 'isSemisimple'> {
  /** Prime-power field size q at which the family is realizable. */
  readonly fieldSize: bigint;
  /** Number of individual classes across all eigenvalue markings in this family. */
  readonly classMultiplicity: bigint;
  /** Order of the determinant-one centralizing torus of one class. */
  readonly centralizerOrder: bigint;
  /** Number of group elements in one class. */
  readonly classSize: bigint;
}

/**
 * The rational centralizing torus surjects by determinant. Thus a
 * determinant-one regular class keeps its full-group class size.
 */
export abstract class RegularDeterminantCatalog<
  P extends DeterminantParameter,
> extends DeterminantOneDomain<P> {
  /**
   * Stream symbolic orbit-length profiles in canonical primary order.
   * Availability is tested separately by each entry's classExists(q).
   * Symbolic marks and polynomial counts are computed lazily when requested.
   */
  get classTypes(): Iterable<RegularClassInfo<P>, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<RegularClassInfo<P>, void, undefined> {
    for (const primary of linearPrimaryProfiles(this.dimension, undefined, true)) {
      yield this.#record(primary);
    }
  }

  /** Check dimension and squarefreeness before marking any orbits. */
  protected regularFamily(input: GeneralLinearClassType, group: 'GL' | 'U'): RegularClassInfo<P> {
    const primary = generalLinearClassParameter(this.dimension, input, group);
    if (primary.some(({ partition }) => partition.length !== 1 || partition[0] !== 1)) {
      throw new RangeError('A regular semisimple spectrum requires partition [1] at every orbit');
    }
    return this.#record(primary);
  }

  #record(primary: GeneralLinearClassType): RegularClassInfo<P> {
    const family = this.family(primary);

    return Object.freeze({
      name: family.name,
      profile: family.profile,
      isSemisimple: true as const,
      conditions: family.conditions,
      get classMultiplicity(): DeterminantCount {
        return family.determinantOneMultiplicity;
      },
      classExists: family.classExists,
      get parameter(): P {
        return family.parameter;
      },
      get centralizerOrder(): LaurentPolynomial {
        return family.reducedCentralizerOrder;
      },
      get classSize(): LaurentPolynomial {
        return family.sizeInAmbient;
      },
      representative: family.semisimplePart,
    });
  }

  /**
   * Stream realizable regular semisimple families with exact sizes and multiplicities.
   * Field validation is immediate. Iteration computes positive-multiplicity entries
   * in the same primary order as classTypes without enumerating their eigenvalues.
   * @throws RangeError for an invalid finite field size.
   */
  specialize(fieldSize: number | bigint): Iterable<NumericRegularClassInfo<P>, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericRegularClassInfo<P>, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: info.isSemisimple,
        fieldSize,
        classMultiplicity,
        get parameter(): P {
          return info.parameter;
        },
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    }
  }
}
