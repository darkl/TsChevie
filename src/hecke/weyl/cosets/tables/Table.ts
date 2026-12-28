import type { Word } from '../../../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  exactFactorIndices,
  tableIndex,
  ProductVector,
} from '../../../characters/products/TableIndex.js';
import type { WeylTableIndex } from '../../Types.js';
import { checkedWord } from '../../Words.js';
import { characterImage } from '../CharacterAction.js';
import { orbitWord, type CosetContext } from '../Context.js';
import type { WeylCosetCharacters, PreferredWeylExtension } from '../Types.js';
import { cosetElementOrder, cosetPowers } from './Powers.js';
import { wrongParameter, type LocalAxes } from './Axes.js';
import type {
  WeylCosetTable,
  WeylCosetRow,
  WeylCosetColumn,
  WeylCosetParameter,
  WeylCosetFactorParameter,
  WeylCosetPower,
  WeylCosetPowerMap,
} from './Types.js';

function unitParameter(): WeylCosetFactorParameter {
  return Object.freeze({
    family: 'split',
    parameter: Object.freeze({ family: 'A', partition: Object.freeze([1]) }),
  });
}
class NativeCosetTable implements WeylCosetTable {
  readonly characters: WeylCosetCharacters;
  readonly size: bigint;
  readonly groupOrder: bigint;
  readonly factorSizes: readonly bigint[];
  readonly #context: CosetContext;
  readonly #axes: readonly LocalAxes[];
  readonly #rows: ProductVector<WeylCosetRow>;
  readonly #columns: ProductVector<WeylCosetColumn>;
  readonly #powers: Pick<WeylCosetTable, 'powerTarget' | 'power' | 'powerMap'>;

  constructor(
    context: CosetContext,
    characters: WeylCosetCharacters,
    axes: readonly LocalAxes[],
    create: (coset: RootDatumCoset) => Promise<WeylCosetTable>,
  ) {
    this.#context = context;
    this.characters = characters;
    this.#axes = axes;
    this.factorSizes = Object.freeze(axes.map((a) => a.size));
    this.size = this.factorSizes.reduce((n, d) => n * d, 1n);
    this.groupOrder = characters.ordinary.order;
    this.#rows = new ProductVector(this.size, (i) => this.#row(i));
    this.#columns = new ProductVector(this.size, (i) => this.#column(i));
    this.#powers = cosetPowers(this, create);
    Object.freeze(this);
  }
  #index(i: WeylTableIndex): bigint {
    return tableIndex(i, this.factorSizes, this.size);
  }
  #tuple(i: bigint): readonly bigint[] {
    return exactFactorIndices(i, this.factorSizes);
  }
  #parameter(
    indices: readonly bigint[],
    parameters: readonly WeylCosetFactorParameter[],
    kind: 'character' | 'class',
  ): WeylCosetParameter {
    if (parameters.length === 0) {
      return unitParameter();
    }
    if (parameters.length === 1) {
      return parameters[0];
    }
    return Object.freeze({ family: 'product', kind, indices, factors: Object.freeze(parameters) });
  }
  #row(i: bigint): WeylCosetRow {
    const indices = this.#tuple(i),
      rows = this.#axes.map((a, k) => a.row(indices[k]));
    const ordinary = Array<bigint>(this.#context.factors.length);
    this.#context.orbits.forEach((orbit, k) => {
      orbit.components.forEach((component, j) => {
        ordinary[component] = characterImage(
          orbit.base.table,
          rows[k].ordinaryIndex,
          this.#context.factors[component].table,
          orbit.pullbacks[j],
        );
      });
    });
    const index = tableIndex(
      ordinary,
      this.characters.ordinary.factorSizes,
      this.characters.ordinary.size,
    );
    return Object.freeze({
      index: i,
      label: rows.map((r) => r.label).join(',') || '1',
      parameter: this.#parameter(
        indices,
        rows.map((r) => r.parameter),
        'character',
      ),
      ordinaryIndex: index,
      degree: this.characters.ordinary.row(index).degree,
    });
  }
  #column(i: bigint): WeylCosetColumn {
    const indices = this.#tuple(i),
      columns = this.#axes.map((a, k) => a.column(indices[k]));
    const word = Object.freeze(
      columns.flatMap((c, k) => c.word.map((s) => this.#context.orbits[k].base.generators[s])),
    );
    const centralizer = columns.reduce((n, c) => n * c.centralizer, 1n);
    if (this.groupOrder % centralizer !== 0n) {
      throw new Error('A coset centralizer must divide the Weyl order');
    }
    return Object.freeze({
      index: i,
      label: columns.map((c) => c.label).join(',') || '1',
      parameter: this.#parameter(
        indices,
        columns.map((c) => c.parameter),
        'class',
      ),
      word,
      centralizer,
      classSize: this.groupOrder / centralizer,
      order: cosetElementOrder(this.characters, word),
    });
  }
  #locate(p: WeylCosetParameter, kind: 'character' | 'class'): bigint {
    const n = this.#axes.length;
    if (n === 0) {
      if (
        p.family === 'split' &&
        p.parameter.family === 'A' &&
        p.parameter.partition.length === 1 &&
        p.parameter.partition[0] === 1
      ) {
        return 0n;
      }
      return wrongParameter();
    }
    const locate = (a: LocalAxes, p: WeylCosetFactorParameter): bigint => {
      if (kind === 'character') {
        return a.rowIndex(p);
      }
      return a.classIndex(p);
    };
    if (n === 1 && p.family !== 'product') {
      return locate(this.#axes[0], p);
    }
    if (p.family !== 'product' || p.kind !== kind || p.factors.length !== n) {
      return wrongParameter();
    }
    const i = this.#index(this.#axes.map((a, k) => locate(a, p.factors[k])));
    if (this.#index(p.indices) !== i) {
      return wrongParameter();
    }
    return i;
  }
  row(i: WeylTableIndex): WeylCosetRow {
    return this.#rows.at(this.#index(i));
  }
  column(i: WeylTableIndex): WeylCosetColumn {
    return this.#columns.at(this.#index(i));
  }
  rowIndex(p: WeylCosetParameter): bigint {
    return this.#locate(p, 'character');
  }
  classIndex(p: WeylCosetParameter): bigint {
    return this.#locate(p, 'class');
  }
  *rows(): Generator<WeylCosetRow, void, undefined> {
    for (let i = 0n; i < this.size; i++) {
      yield this.row(i);
    }
  }
  *columns(): Generator<WeylCosetColumn, void, undefined> {
    for (let i = 0n; i < this.size; i++) {
      yield this.column(i);
    }
  }
  classOf(word: Word): bigint {
    const input = checkedWord(word, this.characters.diagram.length);
    return this.#index(
      this.#context.orbits.map((orbit, k) =>
        this.#axes[k].classOf(orbitWord(this.#context, orbit, input)),
      ),
    );
  }
  extension(row: WeylTableIndex): PreferredWeylExtension {
    return this.characters.extension(this.row(row).ordinaryIndex);
  }
  value(row: WeylTableIndex, column: WeylTableIndex): bigint {
    return this.extension(row).trace(this.column(column).word);
  }
  powerTarget(exponent: number | bigint): Promise<WeylCosetTable> {
    return this.#powers.powerTarget(exponent);
  }
  power(column: WeylTableIndex, exponent: number | bigint): Promise<WeylCosetPower> {
    return this.#powers.power(column, exponent);
  }
  powerMap(exponent: number | bigint): Promise<WeylCosetPowerMap> {
    return this.#powers.powerMap(exponent);
  }
}
/** Load local native axes only when the table interface is requested. */
export async function nativeCosetTable(
  context: CosetContext,
  characters: WeylCosetCharacters,
  create: (coset: RootDatumCoset) => Promise<WeylCosetTable>,
): Promise<WeylCosetTable> {
  const axes = await Promise.all(context.orbits.map((o) => o.provider.axes()));
  return new NativeCosetTable(context, characters, axes, create);
}
