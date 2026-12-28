import type { Word } from '../../coxeter/Coxeter.js';
import {
  factorial,
  partitionCentralizer,
  symmetricCharacter,
} from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { signedCharacter } from '../../unipotent/classical/characters/SignedCharacters.js';
import { evenSignedCharacterValue } from '../../unipotent/type-d/EvenSignedCharacters.js';
import {
  signedImageCycles,
  signedWordImage,
} from '../../unipotent/classical/characters/SignedWords.js';
import {
  evenSignedWordClass,
  evenSignedClassWord,
} from '../../unipotent/type-d/EvenSignedWords.js';
import { typeAHookLengths } from '../../unipotent/type-a/TypeADegrees.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import type {
  Bipartition,
  EvenSignedParameter,
} from '../../unipotent/classical/characters/ClassicalSymbols.js';
import {
  indexedPartitions,
  indexedBipartitions,
  indexedEvenSignedAxes,
  type IndexedAxis,
} from '../characters/ClassicalAxes.js';
import {
  typeAClassWord,
  typeBClassWord,
  evenSignedLabel,
  evenSignedParameter,
} from '../characters/NativeClassical.js';
import { ProductVector } from '../characters/products/TableIndex.js';
import type { HeckeFactorParameter } from '../characters/HeckeCharacterTypes.js';
import { locatePartition, locateSigned } from './Indexing.js';
import { cycleOrder, signedCyclePower } from './CyclePowers.js';
import type { WeylFactor } from './Factor.js';

function hooks(p: readonly number[]): bigint {
  let result = 1n;
  for (const h of typeAHookLengths(p)) {
    result *= BigInt(h);
  }
  return result;
}

function freezePair(p: Bipartition): Bipartition {
  return Object.freeze([Object.freeze(p[0]), Object.freeze(p[1])]);
}

function wrong(): never {
  throw new RangeError('Parameter is outside the native Weyl axis');
}

/** On-demand Murnaghan–Nakayama values and hook dimensions in the native A order. */
function typeA(frame: readonly number[]): WeylFactor {
  const n = frame.length + 1,
    axis = indexedPartitions(n),
    order = factorial(n);
  function label(index: bigint) {
    const partition = Object.freeze(axis.at(index));
    return {
      parameter: Object.freeze({ family: 'A' as const, partition }),
      label: partitionName(partition),
    };
  }
  const rows = new ProductVector(axis.size, (index) => {
    const data = label(index);
    return Object.freeze({ index, ...data, degree: order / hooks(data.parameter.partition) });
  });
  const columns = new ProductVector(axis.size, (index) => {
    const data = label(index),
      p = data.parameter.partition,
      centralizer = partitionCentralizer(p);
    return Object.freeze({
      index,
      ...data,
      word: typeAClassWord(p, frame),
      centralizer,
      classSize: order / centralizer,
      order: cycleOrder([p, []]),
    });
  });
  function locate(p: HeckeFactorParameter): bigint {
    if (p.family !== 'A') {
      return wrong();
    }
    return locatePartition(axis, p.partition);
  }
  return Object.freeze({
    family: 'A',
    size: axis.size,
    order,
    trivial: axis.size - 1n,
    row: (i: bigint) => rows.at(i),
    column: (i: bigint) => columns.at(i),
    classOf: (word: Word) =>
      locatePartition(axis, signedImageCycles(signedWordImage([-1, ...frame], word)).partitions[0]),
    rowIndex: locate,
    classIndex: locate,
    value: (i: bigint, j: bigint) =>
      j === 0n ? rows.at(i).degree : symmetricCharacter(axis.at(i), axis.at(j)),
    power: (j: bigint, k: bigint) =>
      locatePartition(axis, signedCyclePower([axis.at(j), []], k)[0]),
  });
}

/** B/C and D share signed cycles. Only D splits the all-positive even cycle
 * types and equal character pairs. The labels fix the two fork orientations. */
function signed(frame: readonly number[], even: boolean): WeylFactor {
  const n = frame.length,
    fact = factorial(n);
  let rowAxis: IndexedAxis<EvenSignedParameter>,
    columnAxis: IndexedAxis<EvenSignedParameter>,
    family: 'B' | 'D' = 'B',
    trivial: bigint;
  if (even) {
    const axes = indexedEvenSignedAxes(n);
    rowAxis = axes.characters;
    columnAxis = axes.classes;
    family = 'D';
    trivial = locateSigned(rowAxis, [[], [n]]);
  } else {
    const ordinary = indexedBipartitions(n);
    rowAxis = { size: ordinary.size, at: (i) => ({ partitions: ordinary.at(i) }) };
    columnAxis = rowAxis;
    trivial = locateSigned(rowAxis, [[n], []]);
  }
  const order = 2n ** BigInt(n - Number(even)) * fact;
  if (rowAxis.size !== columnAxis.size) {
    throw new Error('Inconsistent signed Weyl axes');
  }

  function label(p: EvenSignedParameter) {
    const partitions = freezePair(p.partitions);
    if (even) {
      return { parameter: evenSignedParameter({ ...p, partitions }), label: evenSignedLabel(p) };
    }
    return {
      parameter: Object.freeze({ family: 'B' as const, bipartition: partitions }),
      label: partitions.map(partitionName).join('.'),
    };
  }
  const rows = new ProductVector(rowAxis.size, (index) => {
    const p = rowAxis.at(index);
    let degree = fact / (hooks(p.partitions[0]) * hooks(p.partitions[1]));
    if (p.degeneracy !== undefined) {
      degree /= 2n;
    }
    return Object.freeze({ index, ...label(p), degree });
  });
  const columns = new ProductVector(columnAxis.size, (index) => {
    const p = columnAxis.at(index),
      pair = p.partitions;
    const centralizer =
      2n ** BigInt(pair[0].length + pair[1].length - Number(even && p.degeneracy === undefined)) *
      partitionCentralizer(pair[0]) *
      partitionCentralizer(pair[1]);
    let word: readonly number[];
    if (even) {
      word = Object.freeze(evenSignedClassWord(p).map((s) => frame[s]));
    } else {
      word = typeBClassWord(pair, frame);
    }
    return Object.freeze({
      index,
      ...label(p),
      word,
      centralizer,
      classSize: order / centralizer,
      order: cycleOrder(pair),
    });
  });
  function locate(axis: typeof rowAxis, p: HeckeFactorParameter): bigint {
    if (even && p.family === 'D') {
      return locateSigned(axis, p.bipartition, p.degeneracy);
    }
    if (!even && p.family === 'B') {
      return locateSigned(rowAxis, p.bipartition);
    }
    return wrong();
  }
  return Object.freeze({
    family,
    size: rowAxis.size,
    order,
    trivial,
    row: (i: bigint) => rows.at(i),
    column: (i: bigint) => columns.at(i),
    classOf(word: Word): bigint {
      if (even) {
        const p = evenSignedWordClass(
          n,
          word.map((s) => frame.indexOf(s)),
        );
        return locateSigned(columnAxis, p.partitions, p.degeneracy);
      }
      return locateSigned(columnAxis, signedImageCycles(signedWordImage(frame, word)).partitions);
    },
    rowIndex: (p: HeckeFactorParameter) => locate(rowAxis, p),
    classIndex: (p: HeckeFactorParameter) => locate(columnAxis, p),
    value(i: bigint, j: bigint): bigint {
      if (j === 0n) {
        return rows.at(i).degree;
      }
      if (even) {
        return evenSignedCharacterValue(rowAxis.at(i), columnAxis.at(j));
      }
      return signedCharacter(rowAxis.at(i).partitions, columnAxis.at(j).partitions);
    },
    power(j: bigint, k: bigint): bigint {
      const original = columnAxis.at(j),
        pair = signedCyclePower(original.partitions, k);
      if (!even) {
        return locateSigned(rowAxis, pair);
      }
      // A nonsplit D type cannot power to an all-positive even partition:
      // an odd positive part stays odd, or a vanishing negative sign leaves odd length.
      const split = pair[1].length === 0 && pair[0].every((x) => x % 2 === 0);
      let degeneracy: 0 | 1 | undefined;
      if (split) {
        degeneracy = original.degeneracy;
      }
      return locateSigned(columnAxis, pair, degeneracy);
    },
  });
}

/** Construct only the requested classical component, retaining its identified frame. */
export function classicalWeylFactor(type: string, frame: readonly number[]): WeylFactor {
  if (type === 'A') {
    return typeA(frame);
  }
  if (type === 'B' || type === 'C' || type === 'D') {
    return signed(frame, type === 'D');
  }
  throw new RangeError('Unsupported classical Weyl component');
}
