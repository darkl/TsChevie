import type { Coxeter } from '../../../coxeter/Coxeter.js';
import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import type { WeylClassFusion } from '../fusion/Types.js';
import type { WeylNormalizer, WeylNormalizerOptions } from './Types.js';

/** Compute N_W(H) and its based complement from a certified actual fusion embedding.
 * No class entries, character providers or ambient Weyl enumeration are used.
 * The complement is canonical relative to this embedded ordered simple base.
 * @throws RangeError for invalid options or exhausted finite-computation allowances. */
export async function weylNormalizer(
  embedding: WeylClassFusion,
  options: WeylNormalizerOptions = {},
): Promise<WeylNormalizer> {
  const settings = settingsCopy(options),
    H = embedding.source.group,
    W = embedding.target.group,
    roots = Object.freeze(Array.from(embedding.simpleRootImages));
  const [{ fusionEmbedding }, { ReflectionNormalizer }] = await Promise.all([
    import('../fusion/Embedding.js'),
    import('./Normalizer.js'),
  ]);
  return new ReflectionNormalizer(H, W, fusionEmbedding(H, W, roots), settings);
}
/** Generate a reflection subgroup from actual roots, or retain an embedded
 * subcoset's actual base. Frobenius is ignored for this ordinary normalizer.
 * Tables are not loaded. Array inputs are snapshotted before asynchronous work.
 * @throws RangeError for invalid roots, a mismatched parent or exhausted allowances. */
export async function weylSubgroupNormalizer(
  group: Coxeter,
  roots: readonly number[] | RootDatumSubcoset,
  options: WeylNormalizerOptions = {},
): Promise<WeylNormalizer> {
  const settings = settingsCopy(options);
  let selected = roots;
  if ('length' in roots) {
    selected = Object.freeze(Array.from(roots));
  }
  const [{ subgroupEmbedding }, { ReflectionNormalizer }] = await Promise.all([
    import('../fusion/Embedding.js'),
    import('./Normalizer.js'),
  ]);
  const data = subgroupEmbedding(group, selected);
  return new ReflectionNormalizer(data.group, group, data.embedding, settings);
}
function settingsCopy(options: WeylNormalizerOptions): WeylNormalizerOptions {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply a Weyl normalizer option record');
  }
  return Object.freeze({ ...options });
}
