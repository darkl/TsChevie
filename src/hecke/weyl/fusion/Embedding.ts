import type { Word } from '../../../coxeter/Coxeter.js';
import { reflectionWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { Coxeter } from '../../../coxeter/Coxeter.js';
import { equalMatrices } from '../../../algebra/Matrix.js';
import { rootSubsystem } from '../../../rootdata/RootSubsystem.js';
import { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';

export interface FusionEmbedding {
  readonly simpleRootImages: readonly number[];
  readonly rootImages: readonly number[];
  readonly generatorImages: readonly Word[];
  readonly inverseGenerators: readonly Word[] | undefined;
}

/** Equal paired Cartan matrices identify the faithful reflection actions
 * on the image span. Verify the full intertwining map on roots by generator
 * orbits as well. No Weyl elements or class catalogs are enumerated. */
export function fusionEmbedding(H: Coxeter, G: Coxeter, roots: readonly number[]): FusionEmbedding {
  const W = G.datum;
  if (roots.length !== H.rank.length) {
    throw new RangeError('Supply one target root per source simple generator');
  }
  const simpleRootImages = Object.freeze(
    Array.from(roots, (r) => {
      if (!Number.isSafeInteger(r) || r < 0 || r >= G.roots.length) {
        throw new RangeError('Embedded root index out of range');
      }
      return r;
    }),
  );
  for (const [i, ri] of simpleRootImages.entries()) {
    for (const [j, rj] of simpleRootImages.entries()) {
      let pairing = 0n;
      for (let k = 0; k < W.rank; k++) {
        pairing += BigInt(W.coroots[ri][k]) * BigInt(W.roots[rj][k]);
      }
      if (pairing !== BigInt(H.cartan[i][j])) {
        throw new RangeError(
          'Embedded roots must have the source paired Cartan matrix in its original order',
        );
      }
    }
  }
  const generatorImages = Object.freeze(simpleRootImages.map((r) => reflectionWord(W, r)));
  const permutations = generatorImages.map((word) => G.wordtoperm(word));
  const images = Array<number>(H.roots.length),
    queue = [...H.rank];
  for (const i of H.rank) {
    images[i] = simpleRootImages[i];
  }
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k];
    for (const s of H.rank) {
      const j = H.permgens[s][i],
        r = permutations[s][images[i]];
      if (images[j] === undefined) {
        images[j] = r;
        queue.push(j);
      } else if (images[j] !== r) {
        throw new RangeError('The proposed roots do not intertwine the source reflection action');
      }
    }
  }
  if (queue.length !== H.roots.length || new Set(images).size !== images.length) {
    throw new RangeError('The proposed root action is not an injective subsystem embedding');
  }
  if (G.orderBigInt % H.orderBigInt !== 0n) {
    throw new Error('A certified Weyl subgroup order must divide its parent order');
  }
  let inverseGenerators: readonly Word[] | undefined;
  if (H.orderBigInt === G.orderBigInt) {
    inverseGenerators = Object.freeze(
      G.rank.map((s) => {
        const r = images.indexOf(s);
        if (r < 0) {
          throw new Error('An equal-order reflection embedding must cover every parent root');
        }
        return reflectionWord(H.datum, r);
      }),
    );
  }
  return Object.freeze({
    simpleRootImages,
    rootImages: Object.freeze(images),
    generatorImages,
    inverseGenerators,
  });
}

/** Derive the existing canonical paired subgroup without loading any tables. */
export function subgroupEmbedding(
  target: Coxeter,
  input: readonly number[] | RootDatumSubcoset,
): { readonly group: Coxeter; readonly embedding: FusionEmbedding } {
  let roots: readonly number[], cartan: readonly (readonly number[])[];
  if (input instanceof RootDatumSubcoset) {
    if (
      !equalMatrices(input.parent.W.cartan, target.cartan) ||
      !equalMatrices(input.parent.W.rootdec, target.datum.rootdec)
    ) {
      throw new RangeError('The embedded subsystem parent must match the target based root system');
    }
    roots = input.simpleRootIndices;
    cartan = input.W.cartan;
  } else {
    const subsystem = rootSubsystem(target.datum, input);
    roots = subsystem.simpleRootIndices;
    cartan = subsystem.W.cartan;
  }
  const group = new Coxeter(cartan);
  return { group, embedding: fusionEmbedding(group, target, roots) };
}
