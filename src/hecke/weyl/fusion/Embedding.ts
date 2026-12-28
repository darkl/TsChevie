import type { Word } from '../../../coxeter/Coxeter.js';
import { reflectionWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { WeylCharacterTable } from '../Types.js';

export interface FusionEmbedding {
  readonly simpleRootImages: readonly number[];
  readonly rootImages: readonly number[];
  readonly generatorImages: readonly Word[];
  readonly inverseGenerators: readonly Word[] | undefined;
}

/** Equal paired Cartan matrices identify the faithful reflection actions
 * on the image span. Verify the full intertwining map on roots by generator
 * orbits as well. No Weyl elements or class catalogs are enumerated. */
export function fusionEmbedding(
  source: WeylCharacterTable,
  target: WeylCharacterTable,
  roots: readonly number[],
): FusionEmbedding {
  const H = source.group,
    G = target.group,
    W = G.datum;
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
  if (target.order % source.order !== 0n) {
    throw new Error('A certified Weyl subgroup order must divide its parent order');
  }
  let inverseGenerators: readonly Word[] | undefined;
  if (source.order === target.order) {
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
