import { orthogonalPlaneCatalog } from '../irreducible/torus-families/OrthogonalPlane.js';
import { cyclicFamily, torusCatalog } from './Tori.js';
import type { OrdinaryGroup, OrdinaryCharacterSelector } from './Types.js';

export function plane(group: Extract<OrdinaryGroup, { kind: 'plane' }>): OrdinaryCharacterSelector {
  const data = orthogonalPlaneCatalog(group);
  return torusCatalog(group, () => data, cyclicFamily(group.kind));
}
