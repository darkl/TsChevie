import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { twistedD2Datum } from '../../type-d/so4/TwistedD2Datum.js';
import { twistedD2CharacterProvider } from '../../type-d/so4/TwistedD2Characters.js';
import { twistedD2CharacterAxis } from '../../type-d/so4/TwistedD2Data.js';
import { twistedDHarishChandraData } from '../harish-chandra/TwistedDHarishChandra.js';
import type { HarishChandraData } from '../harish-chandra/HarishChandraTypes.js';
import { classicalDLusztigData } from '../lusztig/ClassicalDLusztig.js';
import type { LusztigData } from '../lusztig/LusztigTypes.js';

/** Validate the integral form while retaining the caller's complete Frobenius coset. */
function originalCoset(group: RootDatum, coset?: RootDatumCoset): RootDatumCoset {
  if (coset === undefined) {
    throw new RangeError('Twisted D2 Levi maps require factor-interchanging Frobenius');
  }

  twistedD2Datum(group, coset);
  return coset;
}

/**
 * The general D kernels use preferred symbol slots. Transport their target
 * columns with the same axis as the existing twisted-D2 tables and standalone
 * catalog. The source already uses the orbit-A1 partition model at q^2.
 */
function nativeTarget(
  group: RootDatum,
  coset: RootDatumCoset,
  data: Pick<HarishChandraData, 'groupCharacters' | 'scalar'>,
): Pick<HarishChandraData, 'groupCharacters' | 'scalar'> {
  if (data.groupCharacters.length !== twistedD2CharacterAxis.length) {
    throw new Error('Twisted D2 induction requires its two preferred target slots');
  }

  return {
    groupCharacters: twistedD2CharacterProvider(group, coset).characters,
    scalar: Object.freeze(
      data.scalar.map((row) => Object.freeze(twistedD2CharacterAxis.map((j) => row[j]))),
    ),
  };
}

/**
 * Use rank-general twisted-D Harish-Chandra induction on the interchanging
 * A1 pair. Only the empty and full root subsets are stable. The actual paired
 * Levi and full central action are retained independently of its q^2 character model.
 */
export function twistedD2HarishChandraData(
  group: RootDatum,
  roots: readonly number[],
  coset?: RootDatumCoset,
): HarishChandraData {
  const input = originalCoset(group, coset);
  const data = twistedDHarishChandraData(group, roots, input);
  return Object.freeze({ ...data, ...nativeTarget(group, input, data) });
}

/**
 * Reuse the general D Weyl-coset/Fourier construction for rational twisted-D2
 * Levis. The two torus classes retain their actual integral wF, including the
 * order-four pullback, while full-group twists normalize to the original coset.
 */
export function twistedD2LusztigData(
  group: RootDatum,
  roots: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
): LusztigData {
  const input = originalCoset(group, coset);

  // Ambient Weyl words preserve each A1 component, so wF cannot stabilize one of them alone.
  if (roots.length === 1) {
    throw new RangeError('Twisted D2 wF cannot normalize a single A1 Levi component');
  }

  const data = classicalDLusztigData(group, roots, word, input);
  return Object.freeze({ ...data, ...nativeTarget(group, input, data) });
}
