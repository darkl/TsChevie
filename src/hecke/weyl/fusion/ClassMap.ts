import { Rational } from '../../../algebra/Rational.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { ProductVector, resourceBound as bound } from '../../characters/products/TableIndex.js';
import type { WeylCharacterTable, WeylTableIndex, WeylClassFunction } from '../Types.js';
import { checkedWord } from '../Words.js';
import type { WeylClassMap, WeylFusionEntry, WeylFusionOptions } from './Types.js';

/** Substitute the actual reflection words in written multiplication order. */
function transportedWord(word: Word, images: readonly Word[]): Word {
  return Object.freeze(checkedWord(word, images.length).flatMap((s) => images[s]));
}

/** Shared class transport and adjoint for certified actual homomorphisms. */
export class ClassMap implements WeylClassMap {
  readonly source: WeylCharacterTable;
  readonly target: WeylCharacterTable;
  readonly generatorImages: readonly Word[];
  readonly #inverseGenerators: readonly Word[] | undefined;
  readonly #images: ProductVector<bigint>;
  #fibers: ReadonlyMap<bigint, readonly bigint[]> | undefined;

  constructor(
    source: WeylCharacterTable,
    target: WeylCharacterTable,
    generatorImages: readonly Word[],
    kernelOrder: bigint,
    inverseGenerators: readonly Word[] | undefined,
  ) {
    this.source = source;
    this.target = target;
    this.generatorImages = generatorImages;
    this.#inverseGenerators = inverseGenerators;
    this.#images = new ProductVector(source.size, (j) => {
      const c = source.column(j),
        image = target.classOf(this.imageWord(c.word)),
        d = target.column(image);
      let ordersAgree = c.order % d.order === 0n;
      if (kernelOrder === 1n) {
        ordersAgree = c.order === d.order;
      }
      if (
        !ordersAgree ||
        (d.centralizer * kernelOrder) % c.centralizer !== 0n ||
        c.classSize > kernelOrder * d.classSize
      ) {
        throw new Error(
          'A certified class map must respect orders, kernel size and centralizer divisibility',
        );
      }
      return image;
    });
  }
  get images(): readonly bigint[] {
    return this.#images.all();
  }
  imageWord(word: Word): Word {
    return transportedWord(word, this.generatorImages);
  }
  image(sourceClass: WeylTableIndex): bigint {
    return this.#images.at(this.source.column(sourceClass).index);
  }
  *entries(): Generator<WeylFusionEntry, void, undefined> {
    for (let j = 0n; j < this.source.size; j++) {
      yield Object.freeze({ source: j, target: this.image(j) });
    }
  }
  preimages(targetClass: WeylTableIndex, options: WeylFusionOptions = {}): readonly bigint[] {
    const c = this.target.column(targetClass);
    if (this.#inverseGenerators !== undefined) {
      return Object.freeze([this.source.classOf(transportedWord(c.word, this.#inverseGenerators))]);
    }
    if (this.#fibers === undefined) {
      if (this.source.size > bound(options.maxSourceClasses, 1_000_000n)) {
        throw new RangeError(
          'Fusion fibers exceed maxSourceClasses; request an individual image or raise the explicit bound',
        );
      }
      const fibers = new Map<bigint, bigint[]>();
      for (const { source, target } of this.entries()) {
        const fiber = fibers.get(target) ?? [];
        fiber.push(source);
        fibers.set(target, fiber);
      }
      this.#fibers = new Map([...fibers].map(([i, classes]) => [i, Object.freeze(classes)]));
    }
    return this.#fibers.get(c.index) ?? Object.freeze([]);
  }
  restrict(value: WeylClassFunction): WeylClassFunction {
    if (value.table !== this.target) {
      throw new RangeError('Restriction requires the fusion target table');
    }
    return this.source.classFunction((j) => value.value(this.image(j)));
  }
  inductionCoefficient(
    sourceRow: WeylTableIndex,
    targetRow: WeylTableIndex,
    options: WeylFusionOptions = {},
  ): bigint {
    return this.source
      .character(sourceRow)
      .scalarProduct(this.restrict(this.target.character(targetRow)), {
        maxClasses: bound(options.maxSourceClasses, 1_000_000n),
      })
      .toBigInt();
  }
  induce(value: WeylClassFunction, options: WeylFusionOptions = {}): WeylClassFunction {
    if (value.table !== this.source) {
      throw new RangeError('Induction requires the fusion source table');
    }
    const settings = Object.freeze({ ...options });
    return this.target.classFunction((i) => {
      let total = new Rational(0);
      for (const j of this.preimages(i, settings)) {
        total = total.add(value.value(j).div(this.source.column(j).centralizer));
      }
      return total.mul(this.target.column(i).centralizer);
    });
  }
}
