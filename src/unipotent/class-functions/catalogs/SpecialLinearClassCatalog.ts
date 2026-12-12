import { q } from '../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { typeAOrderProduct } from '../../type-a/TypeAProducts.js';
import type { GeneralLinearClassType } from '../DeligneLusztigTypes.js';
import { specialLinearClassDomain } from '../GeneralLinearClassFrame.js';
import { generalLinearCentralizerOrder } from '../GeneralLinearClasses.js';
import { deligneLusztigExpression } from '../symbolic/DeligneLusztigExpression.js';
import { specialLinearSpectrum } from '../symbolic/signed-cycles/TypeACycles.js';
import { symbolicElement } from '../symbolic/SymbolicElements.js';
import {
  labeledTorusFormula,
  type DeterminantExpression,
  type LabeledDeterminantValue,
} from './DeterminantExpressions.js';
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

/** One exact value with its relative label inside a determinant-one GL class. */
export type LabeledSpecialLinearValue = LabeledDeterminantValue;

type SpecialLinearFamily = SpecialLinearClassInfo | SpecialLinearJordanInfo;

/** A uniform SL torus sum with the selected family and its determinant-one existence test. */
export type SpecialLinearExpression<Info extends SpecialLinearFamily = SpecialLinearFamily> =
  DeterminantExpression<SpecialLinearParameter, Info>;

function torusFormula<Info extends SpecialLinearFamily>(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Info,
  maximumTerms?: number,
): SpecialLinearExpression<Info> {
  const formula = deligneLusztigExpression(coset, word, classInfo.parameter, maximumTerms);
  return labeledTorusFormula(coset, classInfo, formula);
}

function markSpectrum(profile: LinearProfile) {
  const primary = Object.freeze(
    profile.primary.map(({ degree, partition }, i) =>
      Object.freeze({
        degree,
        partition,
        element: symbolicElement('x' + (i + 1), { fieldDegree: degree }),
      }),
    ),
  );
  return specialLinearSpectrum(primary);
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

  /**
   * Form the regular semisimple sum on the SL torus of a zero-based Weyl word.
   * The theta arguments use the marked cycle order and one global determinant relation.
   * @throws RangeError for invalid words, nonregular profiles or exceeded point budgets.
   */
  expression(
    word: readonly number[],
    profile: SpecialLinearClassProfile | GeneralLinearClassType,
    maximumTerms?: number,
  ): SpecialLinearExpression<SpecialLinearClassInfo> {
    return torusFormula(this.coset, word, this.classInfo(profile), maximumTerms);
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

  /**
   * Form the SL torus sum for a zero-based Weyl word and Jordan profile.
   * Use specializeLabels to retain all relative SL labels for one marking.
   * @throws RangeError for invalid words, profiles or exceeded point budgets (default 100,000).
   * @example
   * const catalog = specialLinearClassTypes(rootdatum('sl', 2), {scope:'all'});
   * const f = catalog.expression([], [{degree:1,partition:[2]}]);
   * f.specializeLabels({fieldSize:3,eigenvalues:{x1:0}}).map(r=>r.label.name); // ["11","2"]
   */
  expression(
    word: readonly number[],
    profile: SpecialLinearClassProfile | GeneralLinearClassType,
    maximumTerms?: number,
  ): SpecialLinearExpression<SpecialLinearJordanInfo> {
    return torusFormula(this.coset, word, this.classInfo(profile), maximumTerms);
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
