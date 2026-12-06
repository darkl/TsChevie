// Spin B Springer conventions follow MIT Chevie.jl tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford cover and faithful partition correspondence: Lusztig,
// Character sheaves on disconnected groups, II, Sections 14.1-14.5.
import { freezeMatrix } from '../../../algebra/Matrix.js';
import { cartanmat } from '../../../coxeter/CartanFamilies.js';
import type { SpinSpringerSeries } from '../springer/SpinSpringer.js';
import { signedICCCharacters } from '../springer/ClassicalICC.js';
import type {
  SpinSpringerInput,
  SpinICCLabels,
  SpinICCConventions,
} from '../springer/SpinSpringerCatalog.js';

/** Preferred quotient-C and faithful-B Springer character conventions for Spin B. */
export const spinBConventions: SpinICCConventions = Object.freeze({
  base: (data: SpinSpringerInput, index: number): SpinICCLabels => {
    const rank = data.springer.series[index].relativeRank;
    let cartan: readonly (readonly number[])[] = Object.freeze([]);

    if (rank !== 0) {
      cartan = freezeMatrix(cartanmat('C', rank));
    }

    return Object.freeze({
      relativeCartan: cartan,
      characters: signedICCCharacters(rank),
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
      characters: signedICCCharacters(series.relativeRank),
      centralCharacter: Object.freeze([Object.freeze({ order: 2, exponent: 1 })]),
    });
  },
});
