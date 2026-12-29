import type { Coxeter, Permutation } from '../../../coxeter/Coxeter.js';
import {
  PermutationGroupWork,
  generatedPermutationOrder,
  permutationIdentity,
  isIdentityPermutation,
} from '../../../coxeter/PermutationGroup.js';
import { resourceBound } from '../../characters/products/TableIndex.js';
import type { WeylNormalizer, WeylNormalizerOptions } from './Types.js';

/** The shared finite permutation work counter, with local subsystem statistics. */
export class NormalizerWork extends PermutationGroupWork {
  parabolicObjects = 0;
  subsystemObjects = 0;
  constructor(options: WeylNormalizerOptions, label: string = 'Weyl normalizer') {
    super(
      {
        maximumObjects: resourceBound(options.maximumObjects, 10000n),
        maximumOperations: resourceBound(options.maximumOperations, 10000000n),
      },
      label,
    );
  }
  snapshot(): WeylNormalizer['computation'] {
    return Object.freeze({
      operations: this.operations,
      parabolicObjects: this.parabolicObjects,
      subsystemObjects: this.subsystemObjects,
      pointObjects: this.pointObjects,
    });
  }
  object(size: number, kind: 'parabolicObjects' | 'subsystemObjects'): void {
    this.checkOrbit(size);
    this[kind]++;
  }
}
export function identityAction(W: Coxeter): number[] {
  return permutationIdentity(W.roots.length);
}
export function isIdentity(p: Permutation): boolean {
  return isIdentityPermutation(p);
}
/** Use the ambient simple roots as the shared chain's faithful permutation base. */
export function generatedOrder(
  W: Coxeter,
  input: readonly Permutation[],
  work: NormalizerWork,
): bigint {
  return generatedPermutationOrder(W.roots.length, W.rank, input, work);
}
