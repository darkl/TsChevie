import type { Word } from '../../../../coxeter/Coxeter.js';
import type { WeylCharacterTable } from '../../Types.js';
import type { CosetFactor } from '../Context.js';
import { characterImage } from '../CharacterAction.js';
import {
  comparePartitions,
  type Bipartition,
} from '../../../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionName } from '../../../../unipotent/classical/characters/PartitionNames.js';
import {
  signedWordImage,
  signedImageCycles,
} from '../../../../unipotent/classical/characters/SignedWords.js';
import {
  factorial,
  partitionCentralizer,
} from '../../../../unipotent/classical/characters/SymmetricCharacters.js';
import { indexedOddSignedClasses } from '../../../characters/ClassicalAxes.js';
import { typeBClassWord } from '../../../characters/NativeClassical.js';
import { ProductVector } from '../../../characters/products/TableIndex.js';
import { indexedPreferredD } from '../PreferredAxis.js';
import { locateSigned } from '../../Indexing.js';
import { wrongParameter, type LocalAxes, type LocalRow, type LocalColumn } from './Axes.js';
import type { WeylCosetFactorParameter } from './Types.js';

/** Native B labels, transported through exactly the same fork frame as its
 * preferred extension. No enumeration of B characters or classes is needed. */
export function twistedDAxes(
  factor: CosetFactor,
  standard: WeylCharacterTable,
  toStandard: Word,
  toOriginal: Word,
  bf: Word,
  embed: (word: Word) => Word,
): LocalAxes {
  const n = bf.length,
    rows = indexedPreferredD(n),
    classes = indexedOddSignedClasses(n);
  if (rows.size !== classes.size) {
    throw new Error('Twisted D character and class counts must agree');
  }
  const sf = standard.group.cartantype[0][1],
    order = 2n ** BigInt(n - 1) * factorial(n);
  function label(pair: Bipartition): string {
    return pair.map(partitionName).join('.');
  }
  function parameter(pair: Bipartition): WeylCosetFactorParameter {
    const bipartition = Object.freeze([Object.freeze(pair[0]), Object.freeze(pair[1])] as const);
    return Object.freeze({ family: '2D', bipartition });
  }
  function locate(p: WeylCosetFactorParameter, character: boolean): bigint {
    if (p.family !== '2D') {
      return wrongParameter();
    }
    if (character) {
      return locateSigned(rows, p.bipartition);
    }
    return locateSigned(classes, p.bipartition);
  }
  const rowCache = new ProductVector(rows.size, (i): LocalRow => {
    const pair = rows.at(i);
    let native = pair;
    if (comparePartitions(...pair) > 0) {
      native = [pair[1], pair[0]];
    }
    const ordinary = standard.rowIndex({ family: 'D', bipartition: native });
    return Object.freeze({
      ordinaryIndex: characterImage(standard, ordinary, factor.table, toStandard),
      label: label(pair),
      parameter: parameter(pair),
    });
  });
  const columnCache = new ProductVector(classes.size, (i): LocalColumn => {
    const pair = classes.at(i),
      word: number[] = [];
    let m = 1;
    for (const s of typeBClassWord(pair, bf)) {
      const j = bf.indexOf(s);
      if (j === 0) {
        m = 1 - m;
      } else if (j === 1) {
        word.push(toOriginal[sf[1 - m]]);
      } else {
        word.push(toOriginal[sf[j]]);
      }
    }
    const centralizer =
      2n ** BigInt(pair[0].length + pair[1].length - 1) *
      partitionCentralizer(pair[0]) *
      partitionCentralizer(pair[1]);
    if (order % centralizer !== 0n) {
      throw new Error('A twisted D centralizer must divide the group order');
    }
    return Object.freeze({
      label: label(pair),
      parameter: parameter(pair),
      word: Object.freeze(word),
      centralizer,
    });
  });
  return Object.freeze({
    size: rows.size,
    row: (i: bigint) => rowCache.at(i),
    column: (i: bigint) => columnCache.at(i),
    rowIndex: (p: WeylCosetFactorParameter) => locate(p, true),
    classIndex: (p: WeylCosetFactorParameter) => locate(p, false),
    classOf(word: Word): bigint {
      const image = signedWordImage(bf, [...embed(word.map((s) => toStandard[s])), bf[0]]);
      return locateSigned(classes, signedImageCycles(image).partitions);
    },
  });
}
