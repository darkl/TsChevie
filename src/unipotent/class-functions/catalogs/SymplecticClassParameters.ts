import type { SymplecticSemisimpleCycleParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import { jordanCycles, traceOrbitKeys } from './TraceOrbits.js';
import { selfDualParameter } from './SymplecticSelfDualProfiles.js';
import type {
  SymplecticCatalogDomain,
  SymplecticClassProfile,
  SymplecticTraceOrbitKey,
} from './SymplecticClassTypes.js';

/** One immutable parameter construction, shared by the lazy parameter and trace-key getters. */
export interface SymplecticParameterData {
  readonly parameter: SymplecticSemisimpleCycleParameter;
  readonly traceOrbits: readonly SymplecticTraceOrbitKey[];
}

/**
 * Name one eigenvalue per distinct trace orbit, retaining the signed return
 * field and norm target. Self-dual factors use the catalog's single square-root
 * choice. No Green table, torus, finite field or concrete eigenvalue is needed.
 */
export function symplecticClassParameters(
  profile: SymplecticClassProfile,
  domain: SymplecticCatalogDomain,
): SymplecticParameterData {
  const cycles = jordanCycles(profile.primary, domain.multiplier, domain.squareRoot);
  return Object.freeze({
    parameter: Object.freeze({
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      multiplier: domain.multiplier,
      cycles,
      selfDualBlocks: Object.freeze(
        profile.selfDual.map((block) => selfDualParameter(block, domain)),
      ),
    }),
    traceOrbits: traceOrbitKeys(cycles, domain.multiplier),
  });
}
