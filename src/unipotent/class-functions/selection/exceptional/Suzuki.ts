import { suzukiCatalog } from '../../irreducible/torus-families/Suzuki.js';
import { cyclicFamily, torusCatalog } from '../Tori.js';
import type { OrdinaryGroup, OrdinaryCharacterSelector } from '../Types.js';

export function suzuki(
  group: Extract<OrdinaryGroup, { kind: 'suzuki' }>,
): OrdinaryCharacterSelector {
  const data = suzukiCatalog(group);
  return torusCatalog(group, () => data, cyclicFamily(group.kind));
}
