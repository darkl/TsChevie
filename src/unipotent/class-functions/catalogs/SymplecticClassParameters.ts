import type { SymplecticSemisimpleCycleParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import { symbolicCycleElement } from '../symbolic/signed-cycles/SignedCycleData.js';
import { traceOrbitKeys } from './TraceOrbits.js';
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
  const used = new Set(
    [...domain.multiplier.variables, ...domain.squareRoot.variables].map(
      (variable) => variable.name,
    ),
  );
  let index = 0;
  const nextName = (): string => {
    do {
      index++;
    } while (used.has(`x${index}`));
    const name = `x${index}`;
    used.add(name);
    return name;
  };
  const cycles = profile.primary.map((primary) => {
    const element = symbolicCycleElement(
      nextName(),
      primary.degree,
      primary.sign,
      domain.multiplier,
    );
    return Object.freeze({
      length: primary.degree,
      sign: primary.sign,
      multiplicity: primary.partition.reduce((sum, part) => sum + part, 0),
      unipotentPartition: primary.partition,
      element,
    });
  });
  return Object.freeze({
    parameter: Object.freeze({
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      multiplier: domain.multiplier,
      cycles: Object.freeze(cycles),
      selfDualBlocks: Object.freeze(
        profile.selfDual.map((block) => selfDualParameter(block, domain)),
      ),
    }),
    traceOrbits: traceOrbitKeys(cycles, domain.multiplier),
  });
}
