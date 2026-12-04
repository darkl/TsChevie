// Spin B Springer conventions follow MIT Chevie.jl tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford cover and faithful partition correspondence: Lusztig,
// Character sheaves on disconnected groups, II, Sections 14.1-14.5.
import { freezeMatrix } from '../algebra/Matrix.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { FiniteField } from './FiniteField.js';
import type { ICCSeriesData } from './ICCTypes.js';
import type { SpinValueFamily } from './SpinValues.js';
import type { ClassicalFamilyData } from './ClassicalFamily.js';
import type { SpinSpringerSeries } from './SpinSpringer.js';
import { signedICCNames, signedICCOrder } from './ClassicalICC.js';
import { spinICCSeries, type SpinICCLabels, type SpinICCConventions } from './SpinICC.js';

const conventions: SpinICCConventions = Object.freeze({
  base: (data: ClassicalFamilyData, index: number): SpinICCLabels => {
    const rank = data.springer.series[index].relativeRank;
    let cartan: readonly (readonly number[])[] = Object.freeze([]);

    if (rank !== 0) {
      cartan = freezeMatrix(cartanmat('C', rank));
    }

    return Object.freeze({
      relativeCartan: cartan,
      characters: Object.freeze({ order: signedICCOrder(rank), names: signedICCNames(rank) }),
      centralCharacter: Object.freeze([Object.freeze({ order: 1, exponent: 0 })]),
    });
  },
  faithful: (_rank: number, series: SpinSpringerSeries): SpinICCLabels => {
    let cartan: readonly (readonly number[])[] = Object.freeze([]);

    if (series.relativeRank !== 0) {
      cartan = freezeMatrix(cartanmat('B', series.relativeRank));
    }

    return Object.freeze({
      relativeCartan: cartan,
      characters: Object.freeze({
        order: signedICCOrder(series.relativeRank),
        names: signedICCNames(series.relativeRank),
      }),
      centralCharacter: Object.freeze([Object.freeze({ order: 2, exponent: 1 })]),
    });
  },
});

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
  return spinICCSeries(group, family, conventions, index, field);
}
