import type { UnipotentFamily } from '../UnipotentFamily.js';

/** The identity is the unique geometric unipotent class of a torus. */
export function torusProvider(): UnipotentFamily {
  return Object.freeze({
    geometricClasses: Object.freeze([
      Object.freeze({
        partition: Object.freeze([] as number[]),
        name: '1',
        dimension: 0,
        dimBu: 0,
        componentGroupOrder: 1,
      }),
    ]),
    valueProvider: (): never => {
      throw new RangeError('Value tables for a pure torus are not yet available');
    },
  });
}
