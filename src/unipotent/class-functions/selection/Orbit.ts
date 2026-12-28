import { orthogonalPlaneCatalog } from '../irreducible/torus-families/OrthogonalPlane.js';
import type { TorusOrbitDomain } from '../irreducible/torus-families/Orbits.js';
import { suzukiCatalog } from '../irreducible/torus-families/Suzuki.js';
import { polynomial } from './Exact.js';
import { matrix, residues, torusCatalog, type Parameters } from './Tori.js';
import type { OrdinaryGroup } from './Types.js';

export function orbital(group: Extract<OrdinaryGroup, { kind: 'plane' | 'suzuki' }>) {
  function family({ domain: d }: { domain: TorusOrbitDomain }, prefix: string): Parameters {
    return {
      series: group.kind,
      inputs: residues(d, prefix),
      multiplicity: polynomial(d.multiplicity),
      domain: {
        kind: 'cyclic',
        actions: d.actions.map(matrix),
        ...(d.excludeKernel !== undefined && { excludeKernel: d.excludeKernel.map(polynomial) }),
      },
    };
  }
  if (group.kind === 'suzuki') {
    const data = suzukiCatalog(group);
    return torusCatalog(group, () => data, family);
  }
  const data = orthogonalPlaneCatalog(group);
  return torusCatalog(group, () => data, family);
}
