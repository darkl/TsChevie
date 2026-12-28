import type { WeylCharacterTable } from '../Types.js';
import type { FusionEmbedding } from './Embedding.js';
import type { WeylClassFusion } from './Types.js';
import { ClassMap } from './ClassMap.js';

/** Certified root embedding with the shared exact class transport and branching. */
export class EmbeddedFusion extends ClassMap implements WeylClassFusion {
  readonly subgroupIndex: bigint;
  readonly simpleRootImages: readonly number[];
  readonly rootImages: readonly number[];
  constructor(source: WeylCharacterTable, target: WeylCharacterTable, data: FusionEmbedding) {
    super(source, target, data.generatorImages, 1n, data.inverseGenerators);
    this.subgroupIndex = target.order / source.order;
    this.simpleRootImages = data.simpleRootImages;
    this.rootImages = data.rootImages;
    Object.freeze(this);
  }
}
