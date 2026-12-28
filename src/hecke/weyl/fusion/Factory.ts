import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import { weylCharacterTable } from '../WeylCharacterTable.js';
import type { WeylCharacterTable } from '../Types.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { checkedWord } from '../Words.js';
import { resourceBound } from '../../characters/products/TableIndex.js';
import type { WeylClassFusion, WeylWordFusion, WeylWordFusionOptions } from './Types.js';

/**
 * Certify a reflection-subgroup embedding from actual target roots, one
 * per source simple generator in its original order. Paired Cartan entries
 * and the full root action are checked. The returned fusion is synchronous
 * and lazy; no ordinary character values are needed to identify classes.
 */
export async function weylClassFusion(
  source: WeylCharacterTable,
  target: WeylCharacterTable,
  simpleRootImages: readonly number[],
): Promise<WeylClassFusion> {
  const roots = Object.freeze(Array.from(simpleRootImages));
  const [{ fusionEmbedding }, { EmbeddedFusion }] = await Promise.all([
    import('./Embedding.js'),
    import('./ClassFusion.js'),
  ]);
  return new EmbeddedFusion(source, target, fusionEmbedding(source.group, target.group, roots));
}

/**
 * Generate a reflection subsystem from ambient root indices and derive its
 * source table and embedding. Simple-root inputs retain their supplied order;
 * arbitrary generating roots use the existing canonical positive subsystem base.
 * An existing RootDatumSubcoset supplies that actual base directly. Its parent
 * must have the same based root system as the target; Frobenius is not used
 * for this ordinary Weyl-group fusion.
 */
export async function weylSubgroupFusion(
  target: WeylCharacterTable,
  input: readonly number[] | RootDatumSubcoset,
): Promise<WeylClassFusion> {
  let selection = input;
  if ('length' in input) {
    selection = Object.freeze(Array.from(input));
  }
  const [{ subgroupEmbedding }, { EmbeddedFusion }] = await Promise.all([
    import('./Embedding.js'),
    import('./ClassFusion.js'),
  ]);
  const data = subgroupEmbedding(target.group, selection),
    source = await weylCharacterTable(data.group);
  return new EmbeddedFusion(source, target, data.embedding);
}

/** Certify an arbitrary generator-word map, then fuse its actual native classes.
 * Generator images need not be reflections. Injectivity is required by default;
 * requireInjective:false explicitly permits a kernel and the adjoint uses
 * kernel averaging followed by ordinary subgroup induction.
 * A proposed inverse is checked on both presentations and both compositions.
 * @throws RangeError for invalid words, failed certificates or exceeded allowances. */
export async function weylWordFusion(
  source: WeylCharacterTable,
  target: WeylCharacterTable,
  generatorImages: readonly Word[],
  options: WeylWordFusionOptions = {},
): Promise<WeylWordFusion> {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply a Weyl word-fusion option record');
  }
  let requireInjective = true;
  if (options.requireInjective !== undefined) {
    if (typeof options.requireInjective !== 'boolean') {
      throw new RangeError('requireInjective must be a boolean');
    }
    requireInjective = options.requireInjective;
  }
  const images = snapshotWords(generatorImages, source.group.rank.length, target.group.rank.length),
    maximumObjects = resourceBound(options.maximumObjects, 10000n),
    maximumOperations = resourceBound(options.maximumOperations, 10000000n);
  let inverseGenerators: readonly Word[] | undefined;
  if (options.inverseGeneratorImages !== undefined) {
    inverseGenerators = snapshotWords(
      options.inverseGeneratorImages,
      target.group.rank.length,
      source.group.rank.length,
    );
  }
  const [{ certifyWordFusion }, { WordFusion }] = await Promise.all([
    import('./WordCertification.js'),
    import('./WordFusion.js'),
  ]);
  const data = certifyWordFusion(source.group, target.group, images, {
    maximumObjects,
    maximumOperations,
    requireInjective,
    inverseGenerators,
  });
  return new WordFusion(source, target, data);
}
function snapshotWords(images: readonly Word[], count: number, rank: number): readonly Word[] {
  if (!Array.isArray(images) || images.length !== count) {
    throw new RangeError('Supply one word image per original simple generator');
  }
  return Object.freeze(
    Array.from(images, (word) => {
      if (!Array.isArray(word)) {
        throw new RangeError('Supply a word for each original simple generator');
      }
      return checkedWord(word, rank);
    }),
  );
}
