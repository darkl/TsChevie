import type { SymplecticSemisimpleCycleParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import { elementPower, elementProduct } from '../symbolic/SymbolicElementArithmetic.js';
import { symbolicElement } from '../symbolic/SymbolicElements.js';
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
    let element = symbolicElement(nextName(), { fieldDegree: primary.degree });
    if (primary.sign === -1) {
      element = symbolicElement(element.variables[0].name, {
        fieldDegree: 2 * primary.degree,
        norm: domain.multiplier,
        normToDegree: primary.degree,
      });
    }
    return Object.freeze({
      length: primary.degree,
      sign: primary.sign,
      multiplicity: primary.partition.reduce((sum, part) => sum + part, 0),
      unipotentPartition: primary.partition,
      element,
    });
  });
  const traceOrbits = cycles.map(
    (cycle): SymplecticTraceOrbitKey =>
      Object.freeze({
        kind: 'trace-orbit',
        degree: cycle.length,
        terms: Object.freeze([
          cycle.element.expression,
          elementProduct([domain.multiplier, elementPower(cycle.element, -1)]).expression,
        ] as const),
      }),
  );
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
    traceOrbits: Object.freeze(traceOrbits),
  });
}
