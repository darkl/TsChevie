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
  RegularDeterminantCatalog,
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
/** GL primary data with one partition [1] per distinct irreducible factor. */
export type SpecialLinearClassProfile = LinearProfile;
/** Number of available q-power orbits before the determinant test. */
export type SpecialLinearClassExistenceCondition = LinearOrbitSupply;
/** Symbolic family of regular semisimple classes in SL_n(q). */
export type SpecialLinearClassInfo = RegularClassInfo<SpecialLinearParameter>;
/** One realizable family with cardinalities evaluated at q. */
export type NumericSpecialLinearClassInfo = NumericRegularClassInfo<SpecialLinearParameter>;
/** Field size and eigenvalue marks as multiplicative phases in Q/Z. */
export type SpecialLinearSpecialization = SpectrumSpecialization;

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
    super(
      {
        ...specialLinearClassDomain(input),
        sign: 1,
        orderProduct: typeAOrderProduct,
        mark: markSpectrum,
        centralizer: (profile) => generalLinearCentralizerOrder(profile.primary),
      },
      specialLinearTotal,
    );
    Object.freeze(this);
  }

  /**
   * Select a family by profile or GL primary array. Repeated degrees denote
   * distinct irreducible polynomials. Use classExists(q) to test the determinant fiber.
   * @throws RangeError unless all partitions are [1] and the degrees sum to n.
   */
  classInfo(input: SpecialLinearClassProfile | GeneralLinearClassType): SpecialLinearClassInfo {
    if ('primary' in input) {
      return this.regularFamily(input.primary, 'GL');
    }
    return this.regularFamily(input, 'GL');
  }
}

/**
 * Build the symbolic regular semisimple catalog of split SL_n in its original lattice.
 * @throws RangeError for an incompatible lattice or Frobenius.
 * @example specialLinearClassTypes(rootdatum('sl', 4)).classCount(5); // 103n
 */
export function specialLinearClassTypes(
  input: RootDatum | RootDatumCoset,
): SpecialLinearClassCatalog {
  return new SpecialLinearClassCatalog(input);
}
