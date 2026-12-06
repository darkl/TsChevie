import type { CrystallographicType } from '../coxeter/CartanFamilies.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { hasTwistedD2Action } from './type-d/so4/TwistedD2Datum.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { isCoupledSO4 } from './type-d/so4/SO4Datum.js';

type UnipotentFamilyType = CrystallographicType | 'torus' | 'product' | 'so4' | 'twistedD2';

const cache = new WeakMap<RootDatum, UnipotentFamilyType>();

/**
 * Select a family from the integral root datum and normalized root Frobenius.
 * Test factor interchange before the split-datum cache: one actual SO4 datum
 * can underlie both split and twisted records. Other reducible systems use
 * certified products. The public record retains the original input datum.
 */
export function unipotentFamilyType(group: RootDatum, coset?: RootDatumCoset): UnipotentFamilyType {
  if (hasTwistedD2Action(group, coset)) {
    return 'twistedD2';
  }

  const prior = cache.get(group);

  if (prior !== undefined) {
    return prior;
  }

  let key: UnipotentFamilyType = group.components[0]?.type ?? 'torus';

  if (group.components.length > 1) {
    key = 'product';

    if (isCoupledSO4(group)) {
      key = 'so4';
    }
  }

  cache.set(group, key);
  return key;
}
