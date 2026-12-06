// Type D ICC conventions follow MIT Chevie.jl Ucl.jl and tbl/weyld.jl/weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { FiniteField } from '../FiniteField.js';
import type { ICCSeriesData } from '../green/ICCTypes.js';
import type { SpinValueFamily } from '../classical/isogeny/SpinValues.js';
import { spinICCSeries } from '../classical/springer/SpinICC.js';
import { halfSpinTwistedConventions, spinDConventions } from './TypeDConventions.js';
export { splitDICCCharacters, twistedDICCCharacters } from './TypeDConventions.js';

/**
 * ICC for a validated kernel-preserving D4 half-spin involution.
 * Preferred principal axes and relative Frobenius use the canonical order-two
 * D4 frame. The faithful series uses its transported SO relative B2 frame;
 * the family already expresses Levi roots and geometric local systems in the
 * caller's frame. Central characters evaluate the caller's omega,z generators.
 * The matrices share the generic Spin ICC and Green factors.
 * @throws RangeError for an invalid series or incompatible field characteristic.
 */
export function halfSpinTwistedICCSeries(
  group: RootDatum,
  family: SpinValueFamily,
  index: number,
  field?: FiniteField,
): ICCSeriesData {
  return spinICCSeries(group, family, halfSpinTwistedConventions, index, field);
}

/**
 * Spin D (split or order two) and split half-spin ICC series with actual central characters.
 * SO/PSO local systems inflate before kernel-faithful rows. Even rank records
 * (omega,z); odd rank records the C4 volume omega, with phases +/-i stable
 * at q=1 mod 4 in the split form and q=3 mod 4 for the graph twist.
 * twisted selects preferred extensions and the fork-root permutation. Matrices
 * share the generic Spin ICC and Green caches; geometric component indices stay
 * independent of Frobenius-effective quotients.
 */
export function spinDICCSeries(
  group: RootDatum,
  family: SpinValueFamily,
  index: number,
  field?: FiniteField,
  twisted: boolean = false,
): ICCSeriesData {
  const conventions = spinDConventions(twisted);

  return spinICCSeries(group, family, conventions, index, field);
}
