import type { WeylCharacterTable } from '../Types.js';
import type { WeylWordFusion, WeylWordFusionCertificate } from './Types.js';
import type { WordFusionData } from './WordCertification.js';
import { ClassMap } from './ClassMap.js';

/** Native ordered class transport for a certified, possibly nonreflection map. */
export class WordFusion extends ClassMap implements WeylWordFusion {
  readonly imageOrder: bigint;
  readonly kernelOrder: bigint;
  readonly imageIndex: bigint;
  readonly isInjective: boolean;
  readonly certificate: WeylWordFusionCertificate;
  constructor(source: WeylCharacterTable, target: WeylCharacterTable, data: WordFusionData) {
    super(source, target, data.generatorImages, data.kernelOrder, data.inverseGenerators);
    this.imageOrder = data.imageOrder;
    this.kernelOrder = data.kernelOrder;
    this.imageIndex = target.order / data.imageOrder;
    this.isInjective = data.kernelOrder === 1n;
    this.certificate = data.certificate;
    Object.freeze(this);
  }
}
