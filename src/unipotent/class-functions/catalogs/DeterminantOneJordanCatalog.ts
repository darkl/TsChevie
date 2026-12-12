import { safeNumber } from '../../../algebra/Rational.js';
import type { SemisimpleElement } from '../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { finiteField } from '../../FiniteField.js';
import { cyclicTypeAComponentNames } from '../../type-a/CyclicTypeAData.js';
import type { GeneralLinearClassType } from '../DeligneLusztigTypes.js';
import { generalLinearClassParameter, linearPrimaryProfiles } from '../GeneralLinearClasses.js';
import type { DeterminantCount } from './DeterminantCounts.js';
import {
  determinantJordanTotal,
  splittingIndex,
  splitMultiplicity,
  splitCentralizerOrder,
  splitClassSize,
} from './DeterminantJordanCounts.js';
import {
  DeterminantOneDomain,
  type DeterminantForm,
  type DeterminantParameter,
  type RegularClassInfo,
  type SpectrumSpecialization,
} from './DeterminantOneDomain.js';
import { realizableProfiles } from './PrimaryCounting.js';

/** One determinant coset relative to a chosen ambient representative and cyclic generator. */
export interface DeterminantLabel {
  /** Order of the determinant quotient at this field size. */
  readonly order: number;
  /** Consecutive generator power, starting at zero for the chosen representative. */
  readonly power: number;
  /** Type-A component label, empty for an unsplit class. */
  readonly name: string;
}

/** A GL or U profile with the determinant constraint and its relative SL or SU labels. */
export interface JordanClassInfo<P extends DeterminantParameter>
  extends Pick<
    RegularClassInfo<P>,
    'name' | 'profile' | 'conditions' | 'parameter' | 'classExists'
  > {
  /** True when every Jordan block has size one, including repeated eigenvalues. */
  readonly isSemisimple: boolean;
  /** Number of ambient classes whose eigenvalues have total determinant one. */
  readonly determinantOneMultiplicity: DeterminantCount;
  /** Number of determinant-one classes inside each qualifying ambient class. */
  readonly splittingIndex: DeterminantCount;
  /** Total number of determinant-one classes with this profile. */
  readonly classMultiplicity: DeterminantCount;
  /** Order of the determinant-one centralizer for any one label. */
  readonly centralizerOrder: DeterminantCount;
  /** Size of one class in the determinant kernel, with the splitting index divided out. */
  readonly classSize: DeterminantCount;
  /**
   * Return the relative labels over each qualifying ambient class, or an empty array when absent.
   * @throws RangeError for an invalid finite field size.
   */
  labelsAt(fieldSize: number | bigint): readonly DeterminantLabel[];
  /**
   * Return the semisimple part common to all relative labels at this marking,
   * expressed in the original determinant-one torus. Each eigenvalue repeats
   * according to its Jordan partition; its Weyl orbit is Frobenius stable.
   * @throws RangeError for invalid fields, norms, periods, collisions or determinant.
   */
  semisimplePart(options: SpectrumSpecialization): SemisimpleElement;
}

/** One realizable family with exact counts and a relative label set for each determinant-one ambient class. */
export interface NumericJordanClassInfo<P extends DeterminantParameter>
  extends Pick<JordanClassInfo<P>, 'name' | 'profile' | 'parameter' | 'isSemisimple'> {
  /** Field size q for the chosen Frobenius. */
  readonly fieldSize: bigint;
  /** Number of determinant-one ambient classes in this profile. */
  readonly determinantOneMultiplicity: bigint;
  /** Number of labels per qualifying ambient class. */
  readonly splittingIndex: bigint;
  /** Reuse this set of relative labels separately for each qualifying ambient class. */
  readonly labels: readonly DeterminantLabel[];
  /** Number of determinant-one classes across all markings and labels in the family. */
  readonly classMultiplicity: bigint;
  /** Centralizer order for one label in the determinant kernel. */
  readonly centralizerOrder: bigint;
  /** Number of elements in a single class in the determinant kernel. */
  readonly classSize: bigint;
}

/** Read the determinant quotient in consecutive generator powers, as in the type-A class tables. */
export function relativeLabels(index: bigint): readonly DeterminantLabel[] {
  const order = safeNumber(index);
  return Object.freeze(
    cyclicTypeAComponentNames(order).classes.map((name, power) =>
      Object.freeze({ order, power, name }),
    ),
  );
}

/**
 * The determinant fiber depends on total primary sizes. Splitting the
 * classes inside that fiber uses the individual Jordan block lengths.
 */
export abstract class DeterminantOneJordanCatalog<
  P extends DeterminantParameter,
> extends DeterminantOneDomain<P> {
  /** Include all Jordan partitions, including repeated eigenvalues. */
  readonly scope = 'all' as const;
  readonly #sign: 1 | -1;

  /** Select the ambient determinant group of order q−sign. */
  protected constructor(form: DeterminantForm<P>) {
    super(form, (n: number) => determinantJordanTotal(n, form.sign));
    this.#sign = form.sign;
  }

  /**
   * Stream all symbolic Jordan profiles in canonical primary order, with one slot
   * per distinct eigenvalue orbit. Counts and marks are computed lazily.
   * Each entry's classExists(q) tests its determinant-one existence conditions.
   */
  get classTypes(): Iterable<JordanClassInfo<P>, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<JordanClassInfo<P>, void, undefined> {
    for (const primary of linearPrimaryProfiles(this.dimension)) {
      yield this.#record(primary);
    }
  }

  /** Canonicalize an input profile, retaining a separate slot for each distinct orbit. */
  protected jordanFamily(primary: GeneralLinearClassType, group: 'GL' | 'U'): JordanClassInfo<P> {
    return this.#record(generalLinearClassParameter(this.dimension, primary, group));
  }

  #record(primary: GeneralLinearClassType): JordanClassInfo<P> {
    const family = this.family(primary);
    const sign = this.#sign;
    const index = splittingIndex(sign, primary);
    let total: DeterminantCount | undefined;
    let centralizer: DeterminantCount | undefined;
    let size: DeterminantCount | undefined;

    return Object.freeze({
      name: family.name,
      profile: family.profile,
      conditions: family.conditions,
      isSemisimple: primary.every((block) => block.partition[0] === 1),
      get parameter(): P {
        return family.parameter;
      },
      get determinantOneMultiplicity(): DeterminantCount {
        return family.determinantOneMultiplicity;
      },
      splittingIndex: index,
      get classMultiplicity(): DeterminantCount {
        return (total ??= splitMultiplicity(sign, family.determinantOneMultiplicity, index));
      },
      get centralizerOrder(): DeterminantCount {
        return (centralizer ??= splitCentralizerOrder(sign, family.reducedCentralizerOrder, index));
      },
      get classSize(): DeterminantCount {
        return (size ??= splitClassSize(sign, family.sizeInAmbient, index));
      },
      classExists: family.classExists,
      labelsAt(fieldSize: number | bigint): readonly DeterminantLabel[] {
        if (!family.classExists(fieldSize)) {
          return Object.freeze([]);
        }
        return relativeLabels(index.evaluate(fieldSize).toBigInt());
      },
      semisimplePart: family.semisimplePart,
    });
  }

  /**
   * Stream realizable Jordan families with exact counts and relative labels at q.
   * Field validation is immediate. Iteration follows classTypes order and filters
   * zero multiplicities without enumerating individual eigenvalue assignments.
   * @throws RangeError for an invalid finite field size.
   */
  specialize(fieldSize: number | bigint): Iterable<NumericJordanClassInfo<P>, void, undefined> {
    return this.#numeric(finiteField(fieldSize, 0).q);
  }

  *#numeric(fieldSize: bigint): Generator<NumericJordanClassInfo<P>, void, undefined> {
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
        get parameter(): P {
          return info.parameter;
        },
        centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
        classSize: info.classSize.evaluate(fieldSize).toBigInt(),
      });
    }
  }
}
