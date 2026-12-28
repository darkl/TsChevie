import { safeNumber } from '../../../algebra/Rational.js';
import { permutationOrder } from '../../../coxeter/WeylEnumeration.js';
import { HeckeAlgebra } from '../../HeckeAlgebra.js';
import { heckeFactors } from '../../characters/products/Factors.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { WeylCharacterTable } from '../Types.js';
import { weylCharacterTable } from '../WeylCharacterTable.js';
import { baseLocal, e6Local } from './BaseLocal.js';
import { twistedDLocal } from './TwistedD.js';
import type { CosetContext, CosetFactor, CosetOrbit, LocalProvider } from './Context.js';

async function localProvider(factor: CosetFactor, theta: Word): Promise<LocalProvider> {
  if (theta.every((s, i) => s === i)) {
    return baseLocal(factor, 'split', false);
  }
  const family = factor.table.family;
  if (family === 'A') {
    return baseLocal(factor, '2A', true);
  }
  if (family === 'D') {
    if (permutationOrder(theta) === 2n) {
      return twistedDLocal(factor, theta);
    }
    const { trialityLocal } = await import('./Triality.js');
    return trialityLocal(factor, theta);
  }
  if (family === 'E6') {
    return e6Local(factor);
  }
  throw new RangeError('No preferred ordinary extension for this diagram action');
}

/** Reduce a permutation of components by descent of scalars, retaining both frames. */
export async function cosetContext(
  coset: RootDatumCoset,
  ordinary: WeylCharacterTable,
): Promise<CosetContext> {
  const algebra = new HeckeAlgebra(ordinary.group, 1),
    n = ordinary.group.rank.length;
  const diagram = Object.freeze(coset.phi.slice(0, n));
  if (new Set(diagram).size !== n || diagram.some((s) => s < 0 || s >= n)) {
    throw new RangeError('The normalized coset must permute the simple roots');
  }
  const inverse = Array<number>(n);
  diagram.forEach((s, i) => {
    inverse[s] = i;
  });
  let factors: readonly CosetFactor[] = [];
  if (n !== 0) {
    factors = await Promise.all(
      heckeFactors(algebra, {}).map(async (f) => ({
        algebra: f.algebra,
        generators: f.generators,
        table: await weylCharacterTable(f.algebra.group),
      })),
    );
  }
  const owner = Array<number>(n);
  factors.forEach((f, i) => {
    for (const s of f.generators) {
      owner[s] = i;
    }
  });
  const next = factors.map((f) => owner[diagram[f.generators[0]]]);
  for (const [i, f] of factors.entries()) {
    if (f.generators.some((s) => owner[diagram[s]] !== next[i])) {
      throw new RangeError('Diagram action does not permute connected components');
    }
  }
  const seen = new Set<number>(),
    orbits: CosetOrbit[] = [];
  for (let i = 0; i < factors.length; i++) {
    if (seen.has(i)) {
      continue;
    }
    const components: number[] = [];
    let k = i;
    do {
      components.push(k);
      seen.add(k);
      k = next[k];
    } while (k !== i);
    const base = factors[i];
    const pullbacks = components.map((component, j) =>
      factors[component].generators.map((s) => {
        for (let step = 0; step < j; step++) {
          s = inverse[s];
        }
        return base.generators.indexOf(s);
      }),
    );
    const theta = base.generators.map((s) => {
      for (let j = 0; j < components.length; j++) {
        s = diagram[s];
      }
      return base.generators.indexOf(s);
    });
    orbits.push(
      Object.freeze({
        components: Object.freeze(components),
        returnDiagram: Object.freeze(theta),
        base,
        pullbacks: Object.freeze(pullbacks.map((p) => Object.freeze(p))),
        provider: await localProvider(base, theta),
      }),
    );
  }
  return Object.freeze({
    algebra,
    ordinary,
    factors: Object.freeze(factors),
    diagram,
    diagramOrder: safeNumber(permutationOrder(diagram)),
    orbits: Object.freeze(orbits),
  });
}
