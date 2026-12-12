import { q } from '../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { typeAOrderProduct } from '../../type-a/TypeAProducts.js';
import type { GeneralLinearClassType } from '../DeligneLusztigTypes.js';
import { specialLinearClassDomain } from '../GeneralLinearClassFrame.js';
import { generalLinearCentralizerOrder } from '../GeneralLinearClasses.js';
import { eigenvalueDeterminant } from '../symbolic/GeneralLinearTerms.js';
import { determinantOneConditions, orbitConditions } from '../symbolic/PrimarySpectrum.js';
import { symbolicElement, symbolicFrobenius } from '../symbolic/SymbolicElements.js';
import {
  determinantCount,
  type DeterminantCount,
  type DeterminantCountTerm,
} from './DeterminantCounts.js';
import {
  DeterminantOneJordanCatalog,
  type DeterminantLabel,
  type JordanClassInfo,
  type NumericJordanClassInfo,
} from './DeterminantOneJordanCatalog.js';
import {
  RegularDeterminantCatalog,
  type DeterminantForm,
  type LinearProfile,
  type DeterminantParameter,
  type RegularClassInfo,
  type NumericRegularClassInfo,
  type SpectrumSpecialization,
  type LinearOrbitSupply,
} from './DeterminantOneDomain.js';

/** Distinct q-power orbits with one global product-of-norms equation. */
export interface SpecialLinearParameter extends DeterminantParameter {
  readonly kind: 'special-linear';
}

/** Sum of polynomials active when their character orders divide q−1. */
export type SpecialLinearCount = DeterminantCount;
/** Contribution of the determinant characters of one order. */
export type SpecialLinearCountTerm = DeterminantCountTerm;
/** GL primary data with one partition per distinct irreducible factor. */
export type SpecialLinearClassProfile = LinearProfile;
/** Number of available q-power orbits before the determinant test. */
export type SpecialLinearClassExistenceCondition = LinearOrbitSupply;
/** Symbolic family of regular semisimple classes in SL_n(q). */
export type SpecialLinearClassInfo = RegularClassInfo<SpecialLinearParameter>;
/** One realizable family with cardinalities evaluated at q. */
export type NumericSpecialLinearClassInfo = NumericRegularClassInfo<SpecialLinearParameter>;
/** Field size and eigenvalue marks as multiplicative phases in Q/Z. */
export type SpecialLinearSpecialization = SpectrumSpecialization;

/** Relative SL class label in the cyclic determinant quotient of a GL centralizer. */
export type SpecialLinearLabel = DeterminantLabel;
/** A GL profile with determinant-one multiplicity and relative SL class data. */
export type SpecialLinearJordanInfo = JordanClassInfo<SpecialLinearParameter>;
/** A realizable SL Jordan family with numeric cardinalities and relative labels. */
export type NumericSpecialLinearJordanInfo = NumericJordanClassInfo<SpecialLinearParameter>;

function markSpectrum(profile: LinearProfile) {
  const named = profile.primary.map((p, i) => ({ ...p, eigenvalue: 'x' + (i + 1) }));
  const determinant = eigenvalueDeterminant(named);
  const primary = Object.freeze(
    named.map(({ degree, partition, eigenvalue }) =>
      Object.freeze({
        degree,
        partition,
        element: symbolicElement(eigenvalue, { fieldDegree: degree }),
      }),
    ),
  );
  const orbits = primary.map(({ element, degree }) =>
    Array.from({ length: degree }, (_, i) => symbolicFrobenius(element, i)),
  );

  const parameter: SpecialLinearParameter = Object.freeze({
    kind: 'special-linear',
    primary,
    determinant,
    conditions: determinantOneConditions(orbitConditions(orbits), determinant),
  });
  return { orbits, parameter };
}

function specialLinearForm(
  input: RootDatum | RootDatumCoset,
): DeterminantForm<SpecialLinearParameter> {
  return {
    ...specialLinearClassDomain(input),
    sign: 1,
    orderProduct: typeAOrderProduct,
    mark: markSpectrum,
    centralizer: (profile) => generalLinearCentralizerOrder(profile.primary),
  };
}

function primaryData(
  input: SpecialLinearClassProfile | GeneralLinearClassType,
): GeneralLinearClassType {
  if ('primary' in input) {
    return input.primary;
  }
  return input;
}

// Fulman–Guralnick, Theorem 2.4. The quadratic character contributes
// exactly when n is even and the determinant group has even order.
function specialLinearTotal(n: number): SpecialLinearCount {
  const average = q
    .pow(n)
    .sub((-1) ** n)
    .divExact(q.add(1));
  const terms = [{ order: 1, polynomial: new RationalLaurentPolynomial(average) }];

  if (n % 2 === 0) {
    terms.push({ order: 2, polynomial: new RationalLaurentPolynomial(-1) });
  }
  return determinantCount(1, terms);
}

/**
 * Lazy regular semisimple classes in a split SL_n lattice. A squarefree
 * characteristic polynomial has one class when its constant term is (−1)^n.
 * The class size agrees with GL_n because each field norm is onto.
 */
export class SpecialLinearClassCatalog extends RegularDeterminantCatalog<SpecialLinearParameter> {
  /**
   * Recover natural weights in the supplied simply connected split type-A frame.
   * @throws RangeError for an incompatible lattice or Frobenius.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    super(specialLinearForm(input), specialLinearTotal);
    Object.freeze(this);
  }

  /**
   * Select a family by profile or GL primary array. Repeated degrees denote
   * distinct irreducible polynomials. Use classExists(q) to test the determinant fiber.
   * @throws RangeError unless all partitions are [1] and the degrees sum to n.
   */
  classInfo(input: SpecialLinearClassProfile | GeneralLinearClassType): SpecialLinearClassInfo {
    return this.regularFamily(primaryData(input), 'GL');
  }
}

/** All rational Jordan families of split SL_n with relative determinant-coset labels. */
export class SpecialLinearJordanCatalog extends DeterminantOneJordanCatalog<SpecialLinearParameter> {
  /**
   * Recover the natural weights and use the determinant group of order q−1.
   * @throws RangeError for an incompatible lattice or Frobenius.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    super(specialLinearForm(input));
    Object.freeze(this);
  }

  /**
   * Select a profile or GL primary array. The partition on one eigenspace
   * repeats on the entire orbit. Each label is relative to a choice of GL
   * representative and a generator of the determinant quotient.
   * @throws RangeError for invalid orbit lengths, partitions or total dimension.
   */
  classInfo(input: SpecialLinearClassProfile | GeneralLinearClassType): SpecialLinearJordanInfo {
    return this.jordanFamily(primaryData(input), 'GL');
  }
}

/**
 * Build the symbolic regular semisimple catalog of split SL_n in its original lattice.
 * @throws RangeError for an incompatible lattice or Frobenius.
 * @example specialLinearClassTypes(rootdatum('sl', 4)).classCount(5); // 103n
 */
export function specialLinearClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' },
): SpecialLinearClassCatalog;
/**
 * Include every Jordan profile, counting determinant-one GL classes
 * and the relative SL labels within each class separately.
 * @throws RangeError for an incompatible lattice, Frobenius or scope.
 * @example specialLinearClassTypes(rootdatum('sl', 4), {scope:'all'}).classCount(3); // 51n
 */
export function specialLinearClassTypes(
  input: RootDatum | RootDatumCoset,
  options: { readonly scope: 'all' },
): SpecialLinearJordanCatalog;
export function specialLinearClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' | 'all' },
): SpecialLinearClassCatalog | SpecialLinearJordanCatalog {
  if (options?.scope === 'all') {
    return new SpecialLinearJordanCatalog(input);
  }
  if (options !== undefined && options.scope !== 'regular') {
    throw new RangeError('Expected regular or all SL class scope');
  }
  return new SpecialLinearClassCatalog(input);
}
