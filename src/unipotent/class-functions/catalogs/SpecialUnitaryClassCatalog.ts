import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { safeNumber } from '../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { SemisimpleElement } from '../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { finiteField } from '../../FiniteField.js';
import { cyclicTypeAComponentNames } from '../../type-a/CyclicTypeAData.js';
import type { ConstrainedDeligneLusztigExpression } from '../symbolic/ConstrainedExpressionTypes.js';
import { deligneLusztigExpression } from '../symbolic/DeligneLusztigExpression.js';
import type {
  DeligneLusztigExpressionSpecialization,
  SpecializedDeligneLusztigExpression,
} from '../symbolic/ExpressionTypes.js';
import { generalLinearClassParameter, linearPrimaryProfiles } from '../GeneralLinearClasses.js';
import {
  DeterminantOneDomain,
  RegularDeterminantCatalog,
  type RegularClassInfo,
  type NumericRegularClassInfo,
} from './DeterminantOneDomain.js';
import { realizableProfiles } from './PrimaryCounting.js';
import {
  specialUnitaryTotal,
  specialUnitaryJordanTotal,
  splittingIndex,
  splitMultiplicity,
  splitCentralizerOrder,
  splitClassSize,
  type SpecialUnitaryCount,
} from './SpecialUnitaryCounts.js';
import {
  specialUnitaryForm,
  type SpecialUnitaryParameter,
  type SpecialUnitarySpecialization,
} from './SpecialUnitaryDomain.js';
import type { UnitaryClassProfile, UnitaryPrimaryType } from './UnitaryClassCatalog.js';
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

/** One determinant coset relative to a chosen full-unitary representative and cyclic generator. */
export interface SpecialUnitaryLabel {
  /** Order of the determinant quotient at this field size. */
  readonly order: number;
  /** Consecutive generator power, starting at zero for the chosen representative. */
  readonly power: number;
  /** Type-A component label, empty for an unsplit class. */
  readonly name: string;
}

/** One full-unitary Jordan profile, with counts before and after SU splitting. */
export interface SpecialUnitaryJordanInfo
  extends Pick<
    SpecialUnitaryClassInfo,
    'name' | 'profile' | 'conditions' | 'parameter' | 'classExists'
  > {
  /** True when every Jordan block has size one, including repeated eigenvalues. */
  readonly isSemisimple: boolean;
  /** Number of U classes whose eigenvalues have total determinant one. */
  readonly determinantOneMultiplicity: SpecialUnitaryCount;
  /** Number of SU classes inside each qualifying U class. */
  readonly splittingIndex: SpecialUnitaryCount;
  /** Total number of SU classes with this profile. */
  readonly classMultiplicity: SpecialUnitaryCount;
  /** Order of the SU centralizer for any one label. */
  readonly centralizerOrder: SpecialUnitaryCount;
  /** Size of one SU class, with the splitting index divided out. */
  readonly classSize: SpecialUnitaryCount;
  /**
   * Return the relative labels over each qualifying U class, or an empty array when absent.
   * @throws RangeError for an invalid finite field size.
   */
  labelsAt(fieldSize: number | bigint): readonly SpecialUnitaryLabel[];
  /**
   * Place the repeated spectrum in the original SU torus, forgetting the unipotent part
   * and relative determinant label. Its Weyl orbit is Frobenius stable.
   * @throws RangeError for invalid fields, norms, periods, collisions or determinant.
   */
  semisimplePart(options: SpecialUnitarySpecialization): SemisimpleElement;
}

/** One realizable family with exact counts and a relative label set for each determinant-one U class. */
export interface NumericSpecialUnitaryJordanInfo
  extends Pick<SpecialUnitaryJordanInfo, 'name' | 'profile' | 'parameter' | 'isSemisimple'> {
  /** Prime power q specifying the unitary Frobenius. */
  readonly fieldSize: bigint;
  /** Number of determinant-one U classes in this profile. */
  readonly determinantOneMultiplicity: bigint;
  /** Number of labels per qualifying U class. */
  readonly splittingIndex: bigint;
  /** Reuse this set of relative labels separately for each qualifying U class. */
  readonly labels: readonly SpecialUnitaryLabel[];
  /** Number of SU classes across all markings and labels in the family. */
  readonly classMultiplicity: bigint;
  /** Centralizer order in SU for one label. */
  readonly centralizerOrder: bigint;
  /** Number of elements in a single SU class. */
  readonly classSize: bigint;
}

function relativeLabels(index: bigint): readonly SpecialUnitaryLabel[] {
  const order = safeNumber(index);
  return Object.freeze(
    cyclicTypeAComponentNames(order).classes.map((name, power) =>
      Object.freeze({ order, power, name }),
    ),
  );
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
export class SpecialUnitaryJordanCatalog extends DeterminantOneDomain<SpecialUnitaryParameter> {
  /** Include all Jordan profiles, with repeated eigenvalues and nontrivial unipotent parts. */
  readonly scope = 'all' as const;

  /**
   * Certify the supplied SU lattice before counting or marking spectra.
   * @throws RangeError for an incompatible lattice or Frobenius.
   */
  constructor(input: RootDatumCoset) {
    super(specialUnitaryForm(input), specialUnitaryJordanTotal);
    Object.freeze(this);
  }

  /** Stream full-unitary profiles with symbolic determinant and splitting conditions. */
  get classTypes(): Iterable<SpecialUnitaryJordanInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<SpecialUnitaryJordanInfo, void, undefined> {
    for (const primary of linearPrimaryProfiles(this.dimension)) {
      yield this.#record(primary);
    }
  }

  /**
   * Select a family by exact unitary periods and Jordan partitions on single eigenvalues.
   * @throws RangeError for invalid degrees, partitions or total dimension.
   */
  classInfo(input: UnitaryClassProfile): SpecialUnitaryJordanInfo {
    return this.#record(generalLinearClassParameter(this.dimension, input.primary, 'U'));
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

  #record(primary: readonly UnitaryPrimaryType[]): SpecialUnitaryJordanInfo {
    const family = this.family(primary);
    const index = splittingIndex(primary);
    let total: SpecialUnitaryCount | undefined;
    let centralizer: SpecialUnitaryCount | undefined;
    let size: SpecialUnitaryCount | undefined;

    return Object.freeze({
      name: family.name,
      profile: family.profile,
      conditions: family.conditions,
      isSemisimple: primary.every((block) => block.partition[0] === 1),
      get parameter(): SpecialUnitaryParameter {
        return family.parameter;
      },
      get determinantOneMultiplicity(): SpecialUnitaryCount {
        return family.determinantOneMultiplicity;
      },
      splittingIndex: index,
      get classMultiplicity(): SpecialUnitaryCount {
        return (total ??= splitMultiplicity(family.determinantOneMultiplicity, index));
      },
      get centralizerOrder(): SpecialUnitaryCount {
        return (centralizer ??= splitCentralizerOrder(family.centralizerInAmbient, index));
      },
      get classSize(): SpecialUnitaryCount {
        return (size ??= splitClassSize(family.sizeInAmbient, index));
      },
      classExists: family.classExists,
      labelsAt(fieldSize: number | bigint): readonly SpecialUnitaryLabel[] {
        if (!family.classExists(fieldSize)) {
          return Object.freeze([]);
        }
        return relativeLabels(index.evaluate(fieldSize).toBigInt());
      },
      semisimplePart: family.semisimplePart,
    });
  }

  /**
   * Stream positive-multiplicity families with numerical counts and labels at q.
   * @throws RangeError for an invalid finite field size.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericSpecialUnitaryJordanInfo, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericSpecialUnitaryJordanInfo, void, undefined> {
    for (const [info, classMultiplicity] of realizableProfiles(this.classTypes, fieldSize)) {
      const index = info.splittingIndex.evaluate(fieldSize).toBigInt();
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: info.isSemisimple,
        fieldSize,
        classMultiplicity,
        determinantOneMultiplicity: info.determinantOneMultiplicity.evaluate(fieldSize).toBigInt(),
        splittingIndex: index,
        labels: relativeLabels(index),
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
