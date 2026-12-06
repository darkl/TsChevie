import type { CrystallographicType } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { isCoupledSO4 } from './type-d/so4/SO4Datum.js';

type UnipotentFamilyType = CrystallographicType | 'torus' | 'product' | 'so4';

const cache = new WeakMap<RootDatum, UnipotentFamilyType>();

/**
 * Select a family once from the root system and integral isogeny.
 * Reducible root systems use certified products, with SO4's diagonal central
 * quotient selected before that path. The original root datum remains unchanged.
 */
export function unipotentFamilyType(group: RootDatum): UnipotentFamilyType {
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
