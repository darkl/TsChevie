import type { Coxeter, Permutation, Word } from '../../../coxeter/Coxeter.js';
import { permutationOrder } from '../../../coxeter/WeylEnumeration.js';
import {
  PermutationGroupWork,
  generatedPermutationOrder,
  isIdentityPermutation,
  permutationIdentity,
} from '../../../coxeter/PermutationGroup.js';
import { permutationLimits } from '../../../coxeter/Computation.js';
import type { WeylWordFusionCertificate } from './Types.js';

export interface WordFusionSettings {
  readonly maximumObjects: number | bigint | undefined;
  readonly maximumOperations: number | bigint | undefined;
  readonly requireInjective: boolean;
  readonly inverseGenerators: readonly Word[] | undefined;
}
export interface WordFusionData {
  readonly generatorImages: readonly Word[];
  readonly inverseGenerators: readonly Word[] | undefined;
  readonly imageOrder: bigint;
  readonly kernelOrder: bigint;
  readonly certificate: WeylWordFusionCertificate;
}
function action(
  degree: number,
  word: Word,
  generators: readonly Permutation[],
  work: PermutationGroupWork,
): Permutation {
  work.take(degree);
  let p = permutationIdentity(degree);
  for (const s of word) {
    p = work.compose(p, generators[s]);
  }
  return p;
}
/** Coxeter's finite presentation makes these exact relations sufficient for a homomorphism. */
function relations(W: Coxeter, images: readonly Permutation[], work: PermutationGroupWork): void {
  for (const [s, a] of images.entries()) {
    if (!isIdentityPermutation(work.compose(a, a))) {
      throw new RangeError('A Coxeter generator image must be an involution');
    }
    for (let t = 0; t < s; t++) {
      const m = [2, 3, 4, 6][W.cartan[s][t] * W.cartan[t][s]],
        pair = work.compose(a, images[t]);
      work.take(pair.length);
      if (BigInt(m) % permutationOrder(pair) !== 0n) {
        throw new RangeError('Generator words violate a source Coxeter relation');
      }
    }
  }
}
function same(left: Permutation, right: Permutation): boolean {
  return left.every((x, i) => x === right[i]);
}
/** Certify an actual word homomorphism; faithfulness follows from its image order,
 * or from a fully verified inverse presentation. No group elements are enumerated. */
export function certifyWordFusion(
  H: Coxeter,
  G: Coxeter,
  words: readonly Word[],
  settings: WordFusionSettings,
): WordFusionData {
  const work = new PermutationGroupWork(permutationLimits(settings), 'Weyl word fusion'),
    images = words.map((word) => action(G.roots.length, word, G.permgens, work));
  relations(H, images, work);
  let imageOrder: bigint,
    method: WeylWordFusionCertificate['method'] = 'schreier-order';
  const inverse = settings.inverseGenerators;
  if (inverse !== undefined) {
    if (H.orderBigInt !== G.orderBigInt) {
      throw new RangeError('An inverse-generator certificate requires equal group orders');
    }
    const back = inverse.map((word) => action(H.roots.length, word, H.permgens, work));
    relations(G, back, work);
    for (const s of H.rank) {
      if (!same(action(H.roots.length, words[s], back, work), H.permgens[s])) {
        throw new RangeError('Inverse-generator words fail the source composite identity');
      }
    }
    for (const t of G.rank) {
      if (!same(action(G.roots.length, inverse[t], images, work), G.permgens[t])) {
        throw new RangeError('Inverse-generator words fail the target composite identity');
      }
    }
    imageOrder = G.orderBigInt;
    method = 'inverse-words';
  } else {
    imageOrder = generatedPermutationOrder(G.roots.length, G.rank, images, work);
  }
  if (H.orderBigInt % imageOrder !== 0n || G.orderBigInt % imageOrder !== 0n) {
    throw new Error('A certified homomorphism has inconsistent image-order divisibility');
  }
  const kernelOrder = H.orderBigInt / imageOrder;
  if (settings.requireInjective && kernelOrder !== 1n) {
    throw new RangeError(
      'Generator map is not injective; certified kernel order is ' + kernelOrder,
    );
  }
  return Object.freeze({
    generatorImages: words,
    inverseGenerators: inverse,
    imageOrder,
    kernelOrder,
    certificate: Object.freeze({
      method,
      operations: work.operations,
      pointObjects: work.pointObjects,
    }),
  });
}
