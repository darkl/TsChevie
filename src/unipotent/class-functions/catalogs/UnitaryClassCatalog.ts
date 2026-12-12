import { ONE, ZERO, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { finiteField } from '../../FiniteField.js';
import { unitaryOrderProduct } from '../../type-a/TypeAProducts.js';
import { unitaryClassDomain } from '../GeneralLinearClassFrame.js';
import { deligneLusztigExpression } from '../symbolic/DeligneLusztigExpression.js';
import type { ConstrainedDeligneLusztigExpression } from '../symbolic/ConstrainedExpressionTypes.js';
import {
  generalLinearClassParameter,
  linearCentralizerOrder,
  linearOrbitCount,
  linearPrimaryPools,
  linearPrimaryProfiles,
  linearProfileName,
  unitaryReturnSign,
} from '../GeneralLinearClasses.js';
import type { SymbolicElement } from '../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { symbolicCycleElement } from '../symbolic/signed-cycles/SignedCycleData.js';
import { primaryMultiplicity, realizableProfiles } from './PrimaryCounting.js';

/** A single orbit of nonzero eigenvalues under x ↦ x^(−q). */
export interface UnitaryPrimaryType {
  /** Exact orbit length. An even length d pairs two degree-d/2 irreducibles over F_(q²). */
  readonly degree: number;
  /** Jordan block sizes on one eigenspace, the same at every point of this orbit. */
  readonly partition: readonly number[];
}

/** Rational Jordan data in the full unitary group. */
export interface UnitaryClassProfile {
  /** One entry per distinct orbit, including repeated degree/partition pairs. */
  readonly primary: readonly UnitaryPrimaryType[];
}

/** Marked eigenvalues for deligneLusztigExpression on a full unitary coset. */
export interface UnitaryJordanParameter {
  readonly kind: 'unitary';
  /**
   * Catalog entries use x1, x2, ... in canonical order. Each mark has
   * exact period d under x ↦ x^(−q), disjoint from the other marked orbits.
   * Declare a degree-d field for even d, or a degree-2d field with norm
   * one to the degree-d subfield for odd d.
   */
  readonly primary: readonly (UnitaryPrimaryType & { readonly element: SymbolicElement })[];
}

/** One field-size requirement, shared by all partitions of a given orbit length. */
export interface UnitaryClassExistenceCondition {
  readonly kind: 'orbit-capacity';
  /** Exact period under the unitary Frobenius. */
  readonly degree: number;
  /** Number of distinct orbits needed, one per primary. */
  readonly required: number;
  /** Number of such orbits over the given q, as an exact polynomial. */
  readonly available: RationalLaurentPolynomial;
}

/** One family of U_n(q) classes with fixed Jordan data and varying eigenvalues. */
export interface UnitaryClassInfo {
  /** Canonical label in degree, partition size and lexicographic order. */
  readonly name: string;
  /** Immutable normalized profile for a subsequent classInfo lookup. */
  readonly profile: UnitaryClassProfile;
  /** True exactly when all Jordan blocks have size one. */
  readonly isSemisimple: boolean;
  /** Symbolic orbit representatives in the order of profile.primary. */
  readonly parameter: UnitaryJordanParameter;
  /** The family exists exactly when available(q) ≥ required in every degree. */
  readonly conditions: readonly UnitaryClassExistenceCondition[];
  /** Number of individual classes with this profile, counting equal decorations once. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  /** Full centralizer order of one class representative, including its unipotent radical. */
  readonly centralizerOrder: LaurentPolynomial;
  /** Number of elements in one individual class. */
  readonly classSize: LaurentPolynomial;
  /**
   * Test orbit availability without enumerating eigenvalues or the other profiles.
   * @throws RangeError unless fieldSize is a prime power in the safe integer range.
   */
  classExists(fieldSize: number | bigint): boolean;
}

/** A torus sum together with the field-size conditions of its full unitary class family. */
export interface UnitaryJordanExpression
  extends ConstrainedDeligneLusztigExpression<UnitaryJordanParameter> {
  /** Original unitary Frobenius on the full integral lattice. */
  readonly coset: RootDatumCoset;
  /** Canonical Jordan profile with orbit counts and centralizer order. */
  readonly classInfo: UnitaryClassInfo;
  /**
   * Test the availability of the primary orbits independently of this torus and character.
   * @throws RangeError unless fieldSize is a prime power in the safe integer range.
   */
  classExists(fieldSize: number | bigint): boolean;
}

/** A realizable Jordan family at one prime power. Its marked eigenvalues remain formal. */
export interface NumericUnitaryClassInfo
  extends Pick<UnitaryClassInfo, 'name' | 'profile' | 'parameter' | 'isSemisimple'> {
  /** Prime power q, so the natural module is over F_(q²). */
  readonly fieldSize: bigint;
  /** Positive number of individual classes of this type. */
  readonly classMultiplicity: bigint;
  /** Order of the centralizer in U_n(q). */
  readonly centralizerOrder: bigint;
  /** Size of each individual class. */
  readonly classSize: bigint;
}

// Wall's product, Fulman–Guralnick (arXiv:0902.2238), §3.3.
// Multiply by 1+t^d downwards, then divide by 1−q t^d upwards.
// This gives the aggregate count without enumerating the Jordan profiles.
export function unitaryClassCountPolynomial(n: number): LaurentPolynomial {
  const counts = Array<LaurentPolynomial>(n + 1).fill(ZERO);
  counts[0] = ONE;
  for (let d = 1; d <= n; d++) {
    for (let j = n; j >= d; j--) {
      counts[j] = counts[j].add(counts[j - d]);
    }
    for (let j = d; j <= n; j++) {
      counts[j] = counts[j].add(counts[j - d].shift(1));
    }
  }
  return counts[n];
}

/** Share the exact-period supply across all profiles of one catalog. */
export function unitaryOrbitCounter(): (degree: number) => RationalLaurentPolynomial {
  const orbits = new Map<number, RationalLaurentPolynomial>();
  return (degree: number) => {
    let count = orbits.get(degree);
    if (count === undefined) {
      count = linearOrbitCount(degree, -1);
      orbits.set(degree, count);
    }
    return count;
  };
}

/** The same orbit capacities govern U and SU before imposing determinant one. */
export function unitaryProfileData(
  primary: readonly UnitaryPrimaryType[],
  orbitCount: (degree: number) => RationalLaurentPolynomial,
) {
  const profile = Object.freeze({ primary });
  const pools = linearPrimaryPools(primary, orbitCount);
  const conditions = Object.freeze(
    pools.map(({ degree, count, decorations }) =>
      Object.freeze({
        kind: 'orbit-capacity' as const,
        degree,
        required: decorations.length,
        available: count,
      }),
    ),
  );
  return { profile, pools, conditions };
}

/** Assign formal orbit representatives and their unitary field constraints in profile order. */
export function markUnitaryPrimary(profile: UnitaryClassProfile): UnitaryJordanParameter {
  const one = symbolicConstant(1);
  const primary = profile.primary.map((block, index) =>
    Object.freeze({
      ...block,
      element: symbolicCycleElement(
        'x' + (index + 1),
        block.degree,
        unitaryReturnSign(block.degree),
        one,
      ),
    }),
  );
  return Object.freeze({ kind: 'unitary', primary: Object.freeze(primary) });
}

/** Product of the linear and unitary centralizer factors in the full group. */
export function unitaryCentralizerOrder(profile: UnitaryClassProfile): LaurentPolynomial {
  let order = ONE;
  for (const block of profile.primary) {
    order = order.mul(linearCentralizerOrder(block, unitaryReturnSign(block.degree)));
  }
  return order;
}

/**
 * Lazy Jordan catalog for full U_n(q), in any characteristic.
 * The degree of a primary counts eigenvalues in one unitary orbit.
 * Its dimension contribution is degree times the sum of its Jordan sizes.
 */
export class UnitaryClassCatalog {
  /** Original full type-A lattice, with its central direction. */
  readonly group: RootDatum;
  /** Original coset including the action on the center. */
  readonly coset: RootDatumCoset;
  /** Natural dimension n, equal to the rank including the center. */
  readonly rank: number;
  /** Certified natural weights in the supplied integral basis. */
  readonly weightFrame: Matrix;
  readonly #countOrbits = unitaryOrbitCounter();
  #order?: LaurentPolynomial;
  #total?: LaurentPolynomial;

  /**
   * Certify the integral weight basis and its negative-reversal Frobenius.
   * @throws RangeError for a different lattice or Frobenius action.
   */
  constructor(input: RootDatumCoset) {
    this.weightFrame = unitaryClassDomain(input).frame.weights;
    this.group = input.W;
    this.coset = input;
    this.rank = input.W.rank;
    Object.freeze(this);
  }

  /** Order of U_n(q), including the q-power from its positive roots. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= unitaryOrderProduct(this.rank).shift(
      (this.rank * (this.rank - 1)) / 2,
    ));
  }

  /** Total number of conjugacy classes as a polynomial in q, computed without listing profiles. */
  get classCountPolynomial(): LaurentPolynomial {
    return (this.#total ??= unitaryClassCountPolynomial(this.rank));
  }

  /**
   * Count the nonzero eigenvalue orbits of exact period degree under x ↦ x^(−q).
   * @throws RangeError unless degree is a positive safe integer.
   * @example unitaryClassTypes(rootdatum('u', 2)).orbitCount(2).evaluate(2).toString(); // "0"
   */
  orbitCount(degree: number): RationalLaurentPolynomial {
    return this.#countOrbits(degree);
  }

  /** Stream every symbolic profile, including those unavailable over small fields. */
  get classTypes(): Iterable<UnitaryClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<UnitaryClassInfo, void, undefined> {
    for (const blocks of linearPrimaryProfiles(this.rank)) {
      yield this.#record(blocks);
    }
  }

  /**
   * Look up one Jordan family. Reordering the primary entries or the parts
   * of a partition preserves the family. Repeated entries require distinct orbits.
   * @throws RangeError for invalid degrees, partitions or total dimension.
   */
  classInfo(input: UnitaryClassProfile): UnitaryClassInfo {
    return this.#record(generalLinearClassParameter(this.rank, input.primary, 'U'));
  }

  /**
   * Compute the symbolic Deligne–Lusztig formula on one Jordan family.
   * Supply a zero-based Weyl word w and the profile of a catalog entry.
   * The torus cycles come from wF, including the reversing Frobenius. Each
   * theta argument follows the order of coordinateWeights. Use classExists(q)
   * to test the profile even when the torus has no matching points.
   * @throws RangeError for an invalid word, profile or point budget, including
   * a sum exceeding maximumTerms (default 100,000).
   * @example
   * const catalog = unitaryClassTypes(rootdatum('u', 6));
   * const f = catalog.expression([1,0], {primary:[{degree:2,partition:[2,1]}]});
   * f.terms.map(t => t.coefficient.toString()); // ["-q^2 + 1", "-q^2 + 1"]
   */
  expression(
    word: readonly number[],
    profile: UnitaryClassProfile,
    maximumTerms?: number,
  ): UnitaryJordanExpression {
    const classInfo = this.classInfo(profile);
    const formula = deligneLusztigExpression(this.coset, word, classInfo.parameter, maximumTerms);
    return Object.freeze({
      ...formula,
      coset: this.coset,
      classInfo,
      classExists: classInfo.classExists,
    });
  }

  #record(primary: readonly UnitaryPrimaryType[]): UnitaryClassInfo {
    const { profile, pools, conditions } = unitaryProfileData(primary, this.#countOrbits);
    let parameter: UnitaryJordanParameter | undefined;
    let order: LaurentPolynomial | undefined;
    let size: LaurentPolynomial | undefined;
    const catalog = this;
    return Object.freeze({
      name: linearProfileName(primary),
      profile,
      isSemisimple: primary.every((block) => block.partition[0] === 1),
      classMultiplicity: primaryMultiplicity(pools),
      conditions,
      classExists(fieldSize: number | bigint): boolean {
        const { q } = finiteField(fieldSize, 0);
        return conditions.every(
          ({ available, required }) => available.evaluate(q).toBigInt() >= BigInt(required),
        );
      },
      get parameter(): UnitaryJordanParameter {
        return (parameter ??= markUnitaryPrimary(profile));
      },
      get centralizerOrder(): LaurentPolynomial {
        return (order ??= unitaryCentralizerOrder(profile));
      },
      get classSize(): LaurentPolynomial {
        return (size ??= catalog.groupOrder.divExact(this.centralizerOrder));
      },
    });
  }

  /**
   * Stream the families of positive multiplicity and exact cardinalities at q.
   * @throws RangeError unless fieldSize is a prime power in the safe integer range.
   */
  specialize(fieldSize: number | bigint): Iterable<NumericUnitaryClassInfo, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericUnitaryClassInfo, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: info.isSemisimple,
        fieldSize,
        classMultiplicity,
        get parameter(): UnitaryJordanParameter {
          return info.parameter;
        },
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    }
  }

  /**
   * Count all individual conjugacy classes of U_n(fieldSize).
   * @throws RangeError unless fieldSize is a prime power in the safe integer range.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountPolynomial.evaluate(finiteField(fieldSize, 0).q).toBigInt();
  }
}

/**
 * Construct the symbolic class catalog of the full unitary group, including U1 and U2.
 * @throws RangeError unless the supplied coset is the full unitary vector form.
 * @example unitaryClassTypes(rootdatum('u', 4)).classCount(2); // 60n
 */
export function unitaryClassTypes(input: RootDatumCoset): UnitaryClassCatalog {
  return new UnitaryClassCatalog(input);
}
