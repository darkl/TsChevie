import type { Word } from '../../coxeter/Coxeter.js';
import { integer } from '../../algebra/Rational.js';
import { ProductVector, resourceBound } from '../../hecke/characters/products/TableIndex.js';
import { subspets } from '../RootDatumSubcoset.js';
import type { RationalTwisting, RationalTwistingParameter, RationalTwistings } from './Types.js';

export interface TwistingEntryData {
  readonly label: string;
  readonly parameter: RationalTwistingParameter;
  readonly word: Word;
  readonly order: bigint;
  readonly centralizer: bigint;
  readonly classSize: bigint;
}
export interface TwistingCatalogData
  extends Omit<
    RationalTwistings,
    'entry' | 'entries' | 'forms' | 'toArray' | 'classOf' | 'classIndex'
  > {
  readonly column: (index: bigint) => TwistingEntryData;
  readonly locate: (word: Word) => bigint;
  readonly locateParameter: (parameter: RationalTwistingParameter) => bigint;
}

/** Share lazy entry/subcoset caching and explicit dense guards across both axes. */
export class TwistingsCatalog implements RationalTwistings {
  readonly parent: RationalTwistings['parent'];
  readonly generatingRoots: readonly number[];
  readonly simpleRootIndices: readonly number[];
  readonly rootInclusion: readonly number[];
  readonly subgroupOrder: bigint;
  readonly normalizerOrder: bigint;
  readonly quotientOrder: bigint;
  readonly quotientGenerators: readonly Word[];
  readonly isParabolic: boolean;
  readonly size: bigint;
  readonly convention: RationalTwistings['convention'];
  readonly transporter: Word | undefined;
  readonly computation: RationalTwistings['computation'];
  readonly #data: TwistingCatalogData;
  readonly #entries: ProductVector<RationalTwisting>;

  constructor(data: TwistingCatalogData) {
    this.#data = Object.freeze(data);
    this.parent = data.parent;
    this.generatingRoots = data.generatingRoots;
    this.simpleRootIndices = data.simpleRootIndices;
    this.rootInclusion = data.rootInclusion;
    this.subgroupOrder = data.subgroupOrder;
    this.normalizerOrder = data.normalizerOrder;
    this.quotientOrder = data.quotientOrder;
    this.quotientGenerators = data.quotientGenerators;
    this.isParabolic = data.isParabolic;
    this.size = data.size;
    this.convention = data.convention;
    this.transporter = data.transporter;
    this.computation = data.computation;
    this.#entries = new ProductVector(this.size, (index) => {
      const column = data.column(index);
      let form: RationalTwisting['subcoset'] | undefined;
      return Object.freeze({
        ...column,
        index,
        get subcoset(): RationalTwisting['subcoset'] {
          form ??= subspets(data.parent, data.generatingRoots, column.word);
          return form;
        },
      });
    });
    Object.freeze(this);
  }
  entry(index: number | bigint): RationalTwisting {
    const i = integer(index);
    if (i < 0n || i >= this.size) {
      throw new RangeError('Rational twisting index out of range');
    }
    return this.#entries.at(i);
  }
  *entries(): Generator<RationalTwisting, void, undefined> {
    for (let i = 0n; i < this.size; i++) {
      yield this.entry(i);
    }
  }
  *forms(): Generator<RationalTwisting['subcoset'], void, undefined> {
    for (const entry of this.entries()) {
      yield entry.subcoset;
    }
  }
  toArray(maximumClasses: number | bigint = 10000): readonly RationalTwisting[] {
    const bound = resourceBound(maximumClasses, 10000n);
    if (this.size > bound) {
      throw new RangeError('Rational twistings exceeds maximumClasses; use indexed entries');
    }
    return this.#entries.all();
  }
  classOf(word: Word): bigint {
    return this.#data.locate(word);
  }
  classIndex(parameter: RationalTwistingParameter): bigint {
    if (parameter === null || typeof parameter !== 'object') {
      throw new RangeError('Supply a rational twisting parameter');
    }
    return this.#data.locateParameter(parameter);
  }
}
