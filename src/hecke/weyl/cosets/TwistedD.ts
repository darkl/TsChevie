import type { LocalAxes } from './tables/Axes.js';
// Preferred extensions in MIT Chevie.jl tbl/weyl2d.jl, IsPreferred and
// HeckeRepresentation. Copyright (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import { Coxeter, type Word } from '../../../coxeter/Coxeter.js';
import { HeckeAlgebra } from '../../HeckeAlgebra.js';
import {
  comparePartitions,
  symbolFromBipartition,
  type Bipartition,
} from '../../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionName } from '../../../unipotent/classical/characters/PartitionNames.js';
import { signedCharacter } from '../../../unipotent/classical/characters/SignedCharacters.js';
import {
  signedWordImage,
  signedImageCycles,
} from '../../../unipotent/classical/characters/SignedWords.js';
import { weylCharacterTable } from '../WeylCharacterTable.js';
import { characterImage } from './CharacterAction.js';
import { columnMap } from './BaseLocal.js';
import type { CosetFactor, LocalProvider, LocalExtension, LocalModel } from './Context.js';

/** Native relabeling taking a D4 transposition to the standard fork swap. */
function forkFrame(native: Word): Word {
  const r = native.map((_, i) => i);
  if (native[0] === 1 && native[1] === 0 && native.slice(2).every((s, i) => s === i + 2)) {
    return r;
  }
  if (native.length !== 4 || native[2] !== 2) {
    throw new RangeError('A twisted D provider requires a fork involution');
  }
  const moved = [0, 1, 3].filter((s) => native[s] !== s);
  if (moved.length !== 2 || native[moved[0]] !== moved[1] || native[moved[1]] !== moved[0]) {
    throw new RangeError('A twisted D4 provider requires a transposition');
  }
  r[moved[0]] = 0;
  r[moved[1]] = 1;
  r[[0, 1, 3].find((s) => !moved.includes(s))!] = 3;
  return r;
}

/** Ordinary B_n restriction, with the source's beta-set preference on the extension. */
export async function twistedDLocal(factor: CosetFactor, theta: Word): Promise<LocalProvider> {
  const frame = factor.algebra.group.cartantype[0][1],
    n = frame.length;
  // r maps original local generators to standard native D generators.
  const native = frame.map((s) => frame.indexOf(theta[s]));
  const r = forkFrame(native);
  const standard = await weylCharacterTable(new Coxeter('D', n));
  const sf = standard.group.cartantype[0][1];
  const toStandard = Array<number>(n),
    toOriginal = Array<number>(n);
  for (const [i, s] of frame.entries()) {
    toStandard[s] = sf[r[i]];
    toOriginal[sf[r[i]]] = s;
  }
  const b = new Coxeter('B', n),
    bf = b.cartantype[0][1],
    algebra = new HeckeAlgebra(b, 1);
  function embed(word: Word): Word {
    return word.flatMap((s) => {
      const i = sf.indexOf(s);
      if (i === 0) {
        return [bf[0], bf[1], bf[0]];
      }
      return [bf[i]];
    });
  }
  const cache = new Map<bigint, LocalExtension>();
  let axes: Promise<LocalAxes> | undefined;
  return {
    axes(): Promise<LocalAxes> {
      return (axes ??= import('./tables/TwistedD.js').then((m) =>
        m.twistedDAxes(factor, standard, toStandard, toOriginal, bf, embed),
      ));
    },
    extension(index: bigint): LocalExtension {
      const previous = cache.get(index);
      if (previous !== undefined) {
        return previous;
      }
      const row = factor.table.row(index);
      const j = characterImage(factor.table, index, standard, toOriginal);
      const parameter = standard.row(j).parameter;
      if (parameter.family !== 'D' || parameter.degeneracy !== undefined) {
        throw new RangeError('Split D constituents are not invariant under the fork involution');
      }
      let pair: Bipartition = parameter.bipartition;
      const beta = symbolFromBipartition(pair, 0);
      if (comparePartitions(beta[0], beta[1]) < 0) {
        pair = [pair[1], pair[0]];
      }
      let model: Promise<LocalModel> | undefined;
      const result: LocalExtension = {
        family: '2D',
        label: pair.map(partitionName).join('.'),
        degree: row.degree,
        trace(word: Word): bigint {
          const input = [...embed(word.map((s) => toStandard[s])), bf[0]];
          return signedCharacter(
            pair,
            signedImageCycles(signedWordImage(b.rank, input)).partitions,
          );
        },
        model(): Promise<LocalModel> {
          return (model ??= (async () => {
            const { bipartitionRepresentation } = await import(
              '../../representation/type-b/Bipartition.js'
            );
            const representation = bipartitionRepresentation(algebra, pair);
            return {
              dimension: representation.dimension,
              generator: (s: number, j: number) =>
                columnMap(representation.column(embed([toStandard[s]]), j)),
              phi: (j: number) => columnMap(representation.column([bf[0]], j)),
            };
          })());
        },
      };
      cache.set(index, result);
      return result;
    },
  };
}
