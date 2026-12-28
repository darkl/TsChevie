// Preferred extensions in MIT Chevie.jl tbl/weyl2d.jl, IsPreferred and
// HeckeRepresentation. Copyright (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import type { Word } from '../../../coxeter/Coxeter.js';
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
import { dFrame } from './DFrame.js';
import { characterImage } from './CharacterAction.js';
import type { LocalAxes } from './tables/Axes.js';
import { columnMap } from '../../representation/Columns.js';
import type { CosetFactor, LocalProvider, LocalExtension, LocalModel } from './Context.js';

/** Ordinary B_n restriction, with the source's beta-set preference on the extension. */
export async function twistedDLocal(factor: CosetFactor, theta: Word): Promise<LocalProvider> {
  const { standard, toStandard, toOriginal, b, bf, embed } = await dFrame(factor, theta);
  const algebra = new HeckeAlgebra(b, 1);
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
