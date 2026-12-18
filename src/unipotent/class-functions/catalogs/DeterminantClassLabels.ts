import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { specialLinearClassDomain, specialUnitaryClassDomain } from '../GeneralLinearClassFrame.js';
import {
  specialLinearSpectrum,
  specialUnitarySpectrum,
} from '../symbolic/signed-cycles/TypeACycles.js';
import { normalizedTypeAPrimary } from '../symbolic/signed-cycles/TypeAPrimaryMatching.js';
import { validatedEigenvalues } from '../symbolic/ConstrainedSpecialization.js';
import type { SymbolicElement, SymbolicClassCondition } from '../symbolic/SymbolicElementTypes.js';
import type { DeterminantParameter, SpectrumSpecialization } from './DeterminantOneDomain.js';
import type { SpecialLinearParameter } from './SpecialLinearClassCatalog.js';
import type { SpecialUnitaryParameter } from './SpecialUnitaryDomain.js';
import type { DeterminantCount } from './DeterminantCounts.js';
import { relativeLabels, type DeterminantLabel } from './DeterminantOneJordanCatalog.js';
import { splittingIndex } from './DeterminantJordanCounts.js';

/** Marked Jordan primaries in SL or SU, with their determinant constraint reconstructed. */
export interface DeterminantJordanClassParameter {
  readonly kind: 'special-linear' | 'special-unitary';
  readonly primary: DeterminantParameter['primary'];
}

/** A rational class and its corresponding unipotent and central-quotient fibre marks. */
export interface SpecializedDeterminantJordanClass {
  readonly fieldSize: bigint;
  readonly label: DeterminantLabel;
  /** Relative to the actual unipotent part of the chosen ambient representative. */
  readonly unipotentLabel: DeterminantLabel;
  /** A label in the rational image PSL or PSU, retained inside this ambient class. */
  readonly projectiveLabel: DeterminantLabel;
}

/** One supplied rational determinant-one class, without choosing a field or collapsing its fibre. */
export class DeterminantJordanClass {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly dimension: number;
  readonly parameter: SpecialLinearParameter | SpecialUnitaryParameter;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly labelPower: number;
  readonly splittingIndex: DeterminantCount;
  /** Jordan partition of the actual unipotent part on the full natural space. */
  readonly unipotentPartition: readonly number[];
  readonly #elements: readonly SymbolicElement[];

  /** Retain a determinant-generator power relative to the chosen ambient representative.
   * @throws RangeError for a different lattice, invalid primary data or a negative label power. */
  constructor(
    input: RootDatum | RootDatumCoset,
    parameter: DeterminantJordanClassParameter,
    labelPower: number = 0,
  ) {
    if (!Number.isSafeInteger(labelPower) || labelPower < 0) {
      throw new RangeError('Select a nonnegative determinant label power');
    }
    let domain: ReturnType<typeof specialLinearClassDomain>;
    let family: 'GL' | 'U' = 'GL',
      sign: 1 | -1 = 1;
    if (parameter.kind === 'special-linear') {
      domain = specialLinearClassDomain(input);
    } else if (parameter.kind === 'special-unitary') {
      domain = specialUnitaryClassDomain(input);
      family = 'U';
      sign = -1;
    } else {
      throw new RangeError('Select SL or SU determinant-one data');
    }
    this.group = domain.group;
    this.coset = domain.coset;
    this.dimension = domain.frame.weights.length;
    const primary = normalizedTypeAPrimary(this.dimension, parameter.primary, family);
    let spectrum:
      | ReturnType<typeof specialLinearSpectrum>
      | ReturnType<typeof specialUnitarySpectrum>;
    if (sign === 1) {
      spectrum = specialLinearSpectrum(primary);
    } else {
      spectrum = specialUnitarySpectrum(primary);
    }
    this.parameter = spectrum.parameter;
    this.conditions = spectrum.conditions;
    this.#elements = Object.freeze(primary.map((p) => p.element));
    this.labelPower = labelPower;
    this.splittingIndex = splittingIndex(sign, primary);
    this.unipotentPartition = Object.freeze(
      primary
        .flatMap((p) => Array.from({ length: p.degree }, () => p.partition).flat())
        .sort((a, b) => b - a),
    );
    Object.freeze(this);
  }

  /** Validate the class before identifying its three determinant-coset labels.
   * The unipotent mark uses the same relative base, rather than a new Jordan basis.
   * @throws RangeError for invalid fields, spectrum, determinant or a label outside the fibre. */
  specialize(options: SpectrumSpecialization): SpecializedDeterminantJordanClass {
    const { q } = validatedEigenvalues(this.#elements, this.conditions, options);
    const labels = relativeLabels(this.splittingIndex.evaluate(q).toBigInt());
    const label = labels[this.labelPower];
    if (label === undefined) {
      throw new RangeError('The determinant label power is outside the rational class fibre');
    }
    return Object.freeze({ fieldSize: q, label, unipotentLabel: label, projectiveLabel: label });
  }
}

/** Select an individual SL/SU class and its unchanged unipotent and projective-image fibre label.
 * @throws RangeError for an incompatible determinant-one lattice or invalid symbolic class. */
export function determinantOneJordanClass(
  input: RootDatum | RootDatumCoset,
  parameter: DeterminantJordanClassParameter,
  labelPower?: number,
): DeterminantJordanClass {
  return new DeterminantJordanClass(input, parameter, labelPower);
}
