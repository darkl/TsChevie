import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { ConstrainedDeligneLusztigExpression } from '../symbolic/ConstrainedExpressionTypes.js';
import { deligneLusztigExpression } from '../symbolic/DeligneLusztigExpression.js';
import type {
  DeligneLusztigExpressionSpecialization,
  SpecializedDeligneLusztigExpression,
} from '../symbolic/ExpressionTypes.js';
import {
  DeterminantOneJordanCatalog,
  relativeLabels,
  type DeterminantLabel,
  type JordanClassInfo,
  type NumericJordanClassInfo,
} from './DeterminantOneJordanCatalog.js';
import {
  RegularDeterminantCatalog,
  type RegularClassInfo,
  type NumericRegularClassInfo,
} from './DeterminantOneDomain.js';
import { specialUnitaryTotal } from './SpecialUnitaryCounts.js';
import { specialUnitaryForm, type SpecialUnitaryParameter } from './SpecialUnitaryDomain.js';
import type { UnitaryClassProfile } from './UnitaryClassCatalog.js';
export type {
  SpecialUnitaryParameter,
  SpecialUnitarySpecialization,
} from './SpecialUnitaryDomain.js';

/** One family of regular semisimple SU_n(q) classes with fixed unitary orbit lengths. */
export interface SpecialUnitaryClassInfo extends RegularClassInfo<SpecialUnitaryParameter> {
  /** Distinct orbits under x ↦ x^(−q), each with partition [1]. */
  readonly profile: UnitaryClassProfile;
}

/** One positive-multiplicity SU family with cardinalities evaluated at q. */
export interface NumericSpecialUnitaryClassInfo
  extends NumericRegularClassInfo<SpecialUnitaryParameter> {
  /** Distinct orbits under x ↦ x^(−q), each with partition [1]. */
  readonly profile: UnitaryClassProfile;
}

/**
 * Lazy regular semisimple class catalog for SU_n. Each orbit-length
 * partition of n describes a family. The determinant of a centralizing
 * unitary torus surjects onto the norm-one scalars, so every qualifying
 * full-unitary class gives one SU class of the same size.
 */
export class SpecialUnitaryClassCatalog extends RegularDeterminantCatalog<SpecialUnitaryParameter> {
  /**
   * Recover the natural weights from a simply connected type-A coset.
   * @throws RangeError unless the lattice and Frobenius are those of SU_n.
   */
  constructor(input: RootDatumCoset) {
    super(specialUnitaryForm(input), specialUnitaryTotal);
    Object.freeze(this);
  }

  /**
   * Select one family by full-unitary primary data. Equal lengths denote distinct orbits.
   * @throws RangeError unless all partitions are [1] and the degrees sum to n.
   */
  classInfo(input: UnitaryClassProfile): SpecialUnitaryClassInfo {
    return this.regularFamily(input.primary, 'U');
  }

  /**
   * Form the regular semisimple torus sum for a zero-based Weyl word and orbit profile.
   * The formal theta arguments retain the cycle order and global determinant equation.
   * @throws RangeError for an invalid word, nonregular profile or exceeded point bound.
   */
  expression(
    word: readonly number[],
    profile: UnitaryClassProfile,
    maximumTerms?: number,
  ): SpecialUnitaryExpression<SpecialUnitaryClassInfo> {
    return torusFormula(this.coset, word, this.classInfo(profile), maximumTerms);
  }
}

/** Relative determinant-coset label above a chosen full-unitary class. */
export type SpecialUnitaryLabel = DeterminantLabel;

/** A full-unitary Jordan profile with counts before and after SU splitting. */
export interface SpecialUnitaryJordanInfo extends JordanClassInfo<SpecialUnitaryParameter> {
  /** Exact periods under the unitary Frobenius and partitions on each eigenspace. */
  readonly profile: UnitaryClassProfile;
}

/** A realizable SU family with labels over each determinant-one U class. */
export interface NumericSpecialUnitaryJordanInfo
  extends NumericJordanClassInfo<SpecialUnitaryParameter> {
  /** Exact periods under the unitary Frobenius and partitions on each eigenspace. */
  readonly profile: UnitaryClassProfile;
}

/** One exact specialization with its relative SU class label inside the chosen U class. */
export interface LabeledSpecialUnitaryValue extends SpecializedDeligneLusztigExpression {
  /** Determinant coset relative to the chosen representative and generator. */
  readonly label: SpecialUnitaryLabel;
}

type SpecialUnitaryFamily = SpecialUnitaryClassInfo | SpecialUnitaryJordanInfo;

/** A uniform SU torus sum with the selected family and its determinant-one existence test. */
export interface SpecialUnitaryExpression<Info extends SpecialUnitaryFamily = SpecialUnitaryFamily>
  extends ConstrainedDeligneLusztigExpression<SpecialUnitaryParameter> {
  /** Original Frobenius on the rank n−1 lattice. */
  readonly coset: RootDatumCoset;
  /** Canonical regular or Jordan family used for this expression. */
  readonly classInfo: Info;
  /** Test the determinant-one fiber independently of torus intersection or theta cancellation. */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Evaluate once and return one record per relative SU label at the chosen marking.
   * Each record has the same exact terms and value as specialize(options).
   * @throws RangeError for invalid field, marks, determinant or character coordinates.
   */
  specializeLabels(
    options: DeligneLusztigExpressionSpecialization,
  ): readonly LabeledSpecialUnitaryValue[];
}

function torusFormula<Info extends SpecialUnitaryFamily>(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Info,
  maximumTerms?: number,
): SpecialUnitaryExpression<Info> {
  const formula = deligneLusztigExpression(coset, word, classInfo.parameter, maximumTerms);
  return Object.freeze({
    ...formula,
    coset,
    classInfo,
    classExists: classInfo.classExists,
    specializeLabels(
      options: DeligneLusztigExpressionSpecialization,
    ): readonly LabeledSpecialUnitaryValue[] {
      // The extending rational U torus realizes every determinant and centralizes
      // its SU subtorus. Its conjugations permute the labels and fix theta.
      const result = formula.specialize(options);
      let index = 1n;
      if ('splittingIndex' in classInfo) {
        index = classInfo.splittingIndex.evaluate(result.fieldSize).toBigInt();
      }
      return Object.freeze(
        relativeLabels(index).map((label) => Object.freeze({ ...result, label })),
      );
    },
  });
}

/** All SU_n Jordan families in either characteristic, with relative determinant-coset labels. */
export class SpecialUnitaryJordanCatalog extends DeterminantOneJordanCatalog<SpecialUnitaryParameter> {
  /**
   * Certify the supplied SU lattice before counting or marking spectra.
   * @throws RangeError for an incompatible lattice or Frobenius.
   */
  constructor(input: RootDatumCoset) {
    super(specialUnitaryForm(input));
    Object.freeze(this);
  }

  /**
   * Select a family by exact unitary periods and Jordan partitions on single eigenvalues.
   * @throws RangeError for invalid degrees, partitions or total dimension.
   */
  classInfo(input: UnitaryClassProfile): SpecialUnitaryJordanInfo {
    return this.jordanFamily(input.primary, 'U');
  }

  /**
   * Build a symbolic Deligne–Lusztig sum for a zero-based torus word and Jordan profile.
   * Use specializeLabels to retain every relative SU label at one determinant-one marking.
   * @throws RangeError for an invalid word, profile or point budget (default 100,000).
   * @example
   * const catalog = specialUnitaryClassTypes(rootdatum('su', 4),{scope:'all'});
   * const f = catalog.expression([], {primary:[{degree:1,partition:[4]}]});
   * f.specializeLabels({fieldSize:3,eigenvalues:{x1:0}}).map(r=>r.label.name); // ["1","E4","-1","E4^3"]
   */
  expression(
    word: readonly number[],
    profile: UnitaryClassProfile,
    maximumTerms?: number,
  ): SpecialUnitaryExpression<SpecialUnitaryJordanInfo> {
    return torusFormula(this.coset, word, this.classInfo(profile), maximumTerms);
  }
}

/**
 * Build the symbolic regular semisimple class catalog of SU_n in the supplied weight lattice.
 * @throws RangeError for an incompatible lattice or Frobenius.
 * @example specialUnitaryClassTypes(rootdatum('su', 3)).classCount(3); // 5n
 */
export function specialUnitaryClassTypes(
  input: RootDatumCoset,
  options?: { readonly scope: 'regular' },
): SpecialUnitaryClassCatalog;
/**
 * Include every SU Jordan family, counting the determinant-one U classes and their SU labels separately.
 * @throws RangeError for an incompatible lattice, Frobenius or scope.
 * @example specialUnitaryClassTypes(rootdatum('su', 4),{scope:'all'}).classCount(3); // 71n
 */
export function specialUnitaryClassTypes(
  input: RootDatumCoset,
  options: { readonly scope: 'all' },
): SpecialUnitaryJordanCatalog;
export function specialUnitaryClassTypes(
  input: RootDatumCoset,
  options?: { readonly scope: 'regular' | 'all' },
): SpecialUnitaryClassCatalog | SpecialUnitaryJordanCatalog {
  if (options?.scope === 'all') {
    return new SpecialUnitaryJordanCatalog(input);
  }
  if (options !== undefined && options.scope !== 'regular') {
    throw new RangeError('Expected regular or all SU class scope');
  }
  return new SpecialUnitaryClassCatalog(input);
}
