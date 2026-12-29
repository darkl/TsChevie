import type { Coxeter, Permutation, Word } from '../../../coxeter/Coxeter.js';
import { composePermutation, inversePermutation } from '../../../coxeter/WeylEnumeration.js';
import {
  preservePositiveBase,
  reflectionWord,
} from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { NormalizerWork } from './PermutationWork.js';
import type { FusionEmbedding } from '../fusion/Embedding.js';
import { checkedWord } from '../Words.js';
import { normalizerConstruction } from './Construction.js';
import type {
  WeylNormalizer,
  WeylNormalizerElement,
  WeylNormalizerFactorization,
  WeylNormalizerOptions,
  WeylStandardParabolic,
} from './Types.js';

/** A finite real reflection subgroup splits its normalizer over any chosen chamber.
 * Full ambient permutations distinguish centralizer actions invisible on its base. */
export class ReflectionNormalizer implements WeylNormalizer {
  readonly group: Coxeter;
  readonly subgroup: Coxeter;
  readonly simpleRootImages: readonly number[];
  readonly rootImages: readonly number[];
  readonly generatorImages: readonly Word[];
  readonly quotientOrder: bigint;
  readonly order: bigint;
  readonly isParabolic: boolean;
  readonly standardParabolic: WeylStandardParabolic | undefined;
  readonly computation: WeylNormalizer['computation'];
  readonly complementGenerators: readonly WeylNormalizerElement[];
  readonly normalizerGenerators: readonly Word[];
  readonly #positions: ReadonlyMap<number, number>;
  readonly #canonicalBase: readonly number[];
  readonly #toCanonical: Permutation;
  readonly #fromCanonical: Permutation;

  constructor(H: Coxeter, W: Coxeter, data: FusionEmbedding, options: WeylNormalizerOptions) {
    this.group = W;
    this.subgroup = H;
    this.simpleRootImages = data.simpleRootImages;
    this.rootImages = data.rootImages;
    this.generatorImages = data.generatorImages;
    this.#positions = new Map(data.rootImages.map((r, i) => [r, i]));
    const identity = W.wordtoperm([]);
    this.#toCanonical = preservePositiveBase(W.datum, data.simpleRootImages, identity);
    this.#fromCanonical = inversePermutation(this.#toCanonical);
    this.#canonicalBase = Object.freeze(data.simpleRootImages.map((r) => this.#toCanonical[r]));
    const work = new NormalizerWork(options),
      result = normalizerConstruction(W, data.rootImages, work);
    this.quotientOrder = result.quotientOrder;
    this.order = H.orderBigInt * result.quotientOrder;
    this.isParabolic = result.isParabolic;
    this.standardParabolic = result.standardParabolic;
    this.computation = work.snapshot();
    this.complementGenerators = Object.freeze(
      result.generators.map((word) =>
        this.#element(
          composePermutation(
            composePermutation(this.#toCanonical, W.wordtoperm(word)),
            this.#fromCanonical,
          ),
        ),
      ),
    );
    this.normalizerGenerators = Object.freeze([
      ...data.generatorImages,
      ...this.complementGenerators.map((g) => g.word),
    ]);
    Object.freeze(this);
  }
  #permutation(word: Word): Permutation {
    return this.group.wordtoperm(checkedWord(word, this.group.rank.length));
  }
  #normalizes(p: Permutation): boolean {
    return this.rootImages.every((r) => this.#positions.has(p[r]));
  }
  #element(p: Permutation): WeylNormalizerElement {
    const simplePermutation = this.simpleRootImages.map((r) => {
      const index = this.simpleRootImages.indexOf(p[r]);
      if (index === -1) {
        throw new Error('A normalizer complement failed to preserve its chosen simple base');
      }
      return index;
    });
    return Object.freeze({
      word: Object.freeze(this.group.permtoword(p)),
      rootPermutation: Object.freeze([...p]),
      simplePermutation: Object.freeze(simplePermutation),
    });
  }
  contains(word: Word): boolean {
    return this.#normalizes(this.#permutation(word));
  }
  project(word: Word): WeylNormalizerElement {
    return this.#project(this.#permutation(word));
  }
  #project(p: Permutation): WeylNormalizerElement {
    if (!this.#normalizes(p)) {
      throw new RangeError('The ambient word does not normalize the embedded reflection subgroup');
    }
    const canonical = composePermutation(
        composePermutation(this.#fromCanonical, p),
        this.#toCanonical,
      ),
      positive = preservePositiveBase(this.group.datum, this.#canonicalBase, canonical);
    return this.#element(
      composePermutation(composePermutation(this.#toCanonical, positive), this.#fromCanonical),
    );
  }
  decompose(word: Word): WeylNormalizerFactorization {
    const p = this.#permutation(word),
      complement = this.#project(p),
      h = composePermutation(p, inversePermutation(complement.rootPermutation)),
      local = this.rootImages.map((r) => {
        const index = this.#positions.get(h[r]);
        if (index === undefined) {
          throw new Error('A split normalizer factor left the embedded root system');
        }
        return index;
      });
    return Object.freeze({
      subgroupWord: Object.freeze(this.subgroup.permtoword(local)),
      complement,
    });
  }
  conjugate(subgroupWord: Word, normalizerWord: Word): Word {
    const local = checkedWord(subgroupWord, this.subgroup.rank.length),
      p = this.#permutation(normalizerWord);
    if (!this.#normalizes(p)) {
      throw new RangeError('Conjugation requires an ambient normalizer word');
    }
    const image = local.flatMap((s) => {
      const r = this.#positions.get(p[this.simpleRootImages[s]]);
      if (r === undefined) {
        throw new Error('A normalizer conjugate lost its root inclusion');
      }
      return reflectionWord(this.subgroup.datum, r);
    });
    return Object.freeze(this.subgroup.permtoword(this.subgroup.wordtoperm(image)));
  }
}
