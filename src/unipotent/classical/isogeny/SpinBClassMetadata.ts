// Odd-characteristic Spin B Springer conventions follow MIT Chevie.jl weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford correspondence: Lusztig, Character sheaves on disconnected groups, II, Section 14.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { FiniteField } from '../../FiniteField.js';
import { spinBConventions } from './SpinBConventions.js';
import { spinClassData } from './SpinClassMetadata.js';
import type { SpinClassData, SpinValueFamily } from './SpinValues.js';

/**
 * Odd-characteristic Spin_(2n+1) class metadata in the shared ICC component basis.
 * Kernel-trivial series inflate from SO; the faithful character is appended as
 * z=-1 on every surviving Clifford cover. The preferred relative A1 order is
 * sign, trivial. All odd-field component actions are inner, so the same full
 * ordinary-class representatives and all central C2 characters are fixed.
 * This operation constructs neither Weyl character tables nor Green/ICC matrices.
 */
export function spinBClassData(
  group: RootDatum,
  family: SpinValueFamily,
  field?: FiniteField,
): SpinClassData {
  return spinClassData(group, family, spinBConventions, field);
}
