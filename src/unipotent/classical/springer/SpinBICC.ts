// Spin B Springer conventions follow MIT Chevie.jl tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford cover and faithful partition correspondence: Lusztig,
// Character sheaves on disconnected groups, II, Sections 14.1-14.5.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { FiniteField } from '../../FiniteField.js';
import type { ICCSeriesData } from '../../green/ICCTypes.js';
import type { SpinValueFamily } from '../isogeny/SpinValues.js';
import { spinICCSeries } from './SpinICC.js';
import { spinBConventions } from '../isogeny/SpinBConventions.js';

/**
 * Odd-characteristic Spin_(2n+1) ICC series, including kernel-faithful local systems.
 * Nonfaithful indices are the inflated SO character rows. On a surviving Clifford
 * cover the unique faithful character is appended at index |A_SO(u)| and named
 * z=-1. This basis agrees with the component character expansion used by Green
 * tables while retaining the geometric Spin groups independently of source
 * element-order diagnostics. All odd fields fix the central C2 action.
 */
export function spinBICCSeries(
  group: RootDatum,
  family: SpinValueFamily,
  index: number,
  field?: FiniteField,
): ICCSeriesData {
  return spinICCSeries(group, family, spinBConventions, index, field);
}
