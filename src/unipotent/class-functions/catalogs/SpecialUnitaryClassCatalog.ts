import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { bigInverse, toBig, type BigMatrix, type Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import {
  ss,
  type SemisimpleElement,
} from '../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { finiteField } from '../../FiniteField.js';
import { unitaryOrderProduct } from '../../type-a/TypeAProducts.js';
import { specialUnitaryWeights } from '../GeneralLinearClassFrame.js';
import {
  generalLinearClassParameter,
  linearPrimaryProfiles,
  linearProfileName,
} from '../GeneralLinearClasses.js';
import { validatedEigenvalues } from '../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../symbolic/EigenvalueSpecialization.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { unitarySpectrum } from '../symbolic/signed-cycles/UnitaryCycles.js';
import { realizableProfiles } from './PrimaryCounting.js';
import {
  specialUnitaryMultiplicity,
  specialUnitaryTotal,
  type SpecialUnitaryCount,
} from './SpecialUnitaryCounts.js';
import {
  markUnitaryPrimary,
  unitaryCentralizerOrder,
  unitaryOrbitCounter,
  unitaryProfileData,
  type UnitaryClassProfile,
  type UnitaryJordanParameter,
  type UnitaryPrimaryType,
  type UnitaryClassExistenceCondition,
} from './UnitaryClassCatalog.js';

/** Marked squarefree unitary spectrum with one determinant relation on all its orbits. */
export interface SpecialUnitaryParameter {
  readonly kind: 'special-unitary';
  /** One variable per orbit, in canonical profile order with the U_n field and norm constraints. */
  readonly primary: UnitaryJordanParameter['primary'];
  /** Product of all eigenvalues, including the inverse Frobenius phases. */
  readonly determinant: EigenvalueExpression;
  /** Exact periods, disjointness and the equality determinant = 1. */
  readonly conditions: readonly SymbolicClassCondition[];
}

/** Field size and orbit representatives as exact phases in Q/Z. */
export type SpecialUnitarySpecialization = Pick<
  DeligneLusztigExpressionSpecialization,
  'fieldSize' | 'eigenvalues'
>;

/** One family of regular semisimple SU_n(q) classes with fixed unitary orbit lengths. */
export interface SpecialUnitaryClassInfo {
  /** Canonical full-unitary profile label. */
  readonly name: string;
  /** One partition [1] per distinct orbit. */
  readonly profile: UnitaryClassProfile;
  readonly isSemisimple: true;
  /** Formal eigenvalue marks with the global determinant-one equation. */
  readonly parameter: SpecialUnitaryParameter;
  /** Orbit supplies before the determinant restriction. Use classExists for the full test. */
  readonly conditions: readonly UnitaryClassExistenceCondition[];
  /** Number of distinct SU classes after the determinant restriction. */
  readonly classMultiplicity: SpecialUnitaryCount;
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
   * Place a validated spectrum in the original diagonal torus. Its Weyl orbit
   * is Frobenius stable. The displayed point can require an extension field.
   * @throws RangeError for invalid fields, norms, periods, collisions or determinant.
   */
  representative(options: SpecialUnitarySpecialization): SemisimpleElement;
}

/** One positive-multiplicity family with cardinalities evaluated at q. */
export interface NumericSpecialUnitaryClassInfo
  extends Pick<SpecialUnitaryClassInfo, 'name' | 'profile' | 'parameter' | 'isSemisimple'> {
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

function markSpectrum(profile: UnitaryClassProfile) {
  const { primary } = markUnitaryPrimary(profile);
  const { orbits, conditions, determinant } = unitarySpectrum(primary);
  const equality = Object.freeze({
    kind: 'equal' as const,
    left: determinant,
    right: symbolicConstant(1).expression,
  });
  const parameter: SpecialUnitaryParameter = Object.freeze({
    kind: 'special-unitary',
    primary,
    determinant,
    conditions: Object.freeze([...conditions, equality]),
  });
  return { orbits, parameter };
}

/**
 * Lazy regular semisimple class catalog for SU_n. Each orbit-length
 * partition of n describes a family. The determinant of a centralizing
 * unitary torus surjects onto the norm-one scalars, so every qualifying
 * full-unitary class gives one SU class of the same size.
 */
export class SpecialUnitaryClassCatalog {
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
  readonly #countOrbits = unitaryOrbitCounter();
  #inverse?: BigMatrix;
  #order?: LaurentPolynomial;
  #total?: SpecialUnitaryCount;

  /**
   * Recover the natural weights from a simply connected type-A coset.
   * @throws RangeError unless the lattice and Frobenius are those of SU_n.
   */
  constructor(input: RootDatumCoset) {
    this.weightFrame = specialUnitaryWeights(input);
    this.coset = input;
    this.group = input.W;
    this.rank = input.W.rank;
    this.dimension = this.rank + 1;
    Object.freeze(this);
  }

  /** Order of SU_n(q) as an integer polynomial in q. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= unitaryOrderProduct(this.dimension)
      .divExact(q.add(1))
      .shift((this.dimension * this.rank) / 2));
  }

  /** Symbolic count of all regular semisimple classes, computed without traversing the profiles. */
  get classCountFormula(): SpecialUnitaryCount {
    return (this.#total ??= specialUnitaryTotal(this.dimension));
  }

  /**
   * Count regular semisimple classes in SU_n(q).
   * @throws RangeError for an invalid finite field size.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(fieldSize).toBigInt();
  }

  /** Lazy orbit-length profiles, including families absent over small fields. */
  get classTypes(): Iterable<SpecialUnitaryClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<SpecialUnitaryClassInfo, void, undefined> {
    for (const primary of linearPrimaryProfiles(this.dimension, undefined, true)) {
      yield this.#record(primary);
    }
  }

  /**
   * Select one family by full-unitary primary data. Equal lengths denote distinct orbits.
   * @throws RangeError unless all partitions are [1] and the degrees sum to n.
   */
  classInfo(input: UnitaryClassProfile): SpecialUnitaryClassInfo {
    const primary = generalLinearClassParameter(this.dimension, input.primary, 'U');
    if (primary.some(({ partition }) => partition.length !== 1 || partition[0] !== 1)) {
      throw new RangeError('A regular semisimple spectrum requires partition [1] at every orbit');
    }
    return this.#record(primary);
  }

  #record(primary: readonly UnitaryPrimaryType[]): SpecialUnitaryClassInfo {
    const { profile, conditions } = unitaryProfileData(primary, this.#countOrbits);
    const catalog = this;
    let marked: ReturnType<typeof markSpectrum> | undefined;
    let multiplicity: SpecialUnitaryCount | undefined;
    let order: LaurentPolynomial | undefined;
    let size: LaurentPolynomial | undefined;
    return Object.freeze({
      name: linearProfileName(primary),
      profile,
      isSemisimple: true as const,
      conditions,
      get classMultiplicity(): SpecialUnitaryCount {
        return (multiplicity ??= specialUnitaryMultiplicity(catalog.dimension, conditions));
      },
      classExists(fieldSize: number | bigint): boolean {
        return this.classMultiplicity.evaluate(fieldSize).toBigInt() > 0n;
      },
      get parameter(): SpecialUnitaryParameter {
        return (marked ??= markSpectrum(profile)).parameter;
      },
      get centralizerOrder(): LaurentPolynomial {
        return (order ??= unitaryCentralizerOrder(profile).divExact(q.add(1)));
      },
      get classSize(): LaurentPolynomial {
        return (size ??= catalog.groupOrder.divExact(this.centralizerOrder));
      },
      representative(options: SpecialUnitarySpecialization): SemisimpleElement {
        const { orbits, parameter } = (marked ??= markSpectrum(profile));
        const elements = parameter.primary.map((block) => block.element);
        const field = validatedEigenvalues(elements, parameter.conditions, options);
        // The first n-1 weights form a basis. The last value follows from
        // the validated product relation, with no choice of a scalar root.
        const phases = orbits
          .flat()
          .slice(0, -1)
          .map((element) => eigenvaluePhase(element.expression, field.q, field.values));
        const inverse = (catalog.#inverse ??= bigInverse(toBig(catalog.weightFrame.slice(0, -1))));
        return ss(catalog.group, phases).pullback(inverse);
      },
    });
  }

  /**
   * Stream realizable regular semisimple families with exact sizes and multiplicities.
   * @throws RangeError for an invalid finite field size.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericSpecialUnitaryClassInfo, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericSpecialUnitaryClassInfo, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: info.isSemisimple,
        fieldSize,
        classMultiplicity,
        get parameter(): SpecialUnitaryParameter {
          return info.parameter;
        },
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    }
  }
}

/**
 * Build the symbolic regular semisimple class catalog of SU_n in the supplied weight lattice.
 * @throws RangeError for an incompatible lattice or Frobenius.
 * @example specialUnitaryClassTypes(rootdatum('su', 3)).classCount(3); // 5n
 */
export function specialUnitaryClassTypes(input: RootDatumCoset): SpecialUnitaryClassCatalog {
  return new SpecialUnitaryClassCatalog(input);
}
