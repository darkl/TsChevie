// Preferred longest-element extensions: MIT Chevie.jl weyl2a.jl and weyl2e6.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { columnMap } from '../../representation/Columns.js';
import type { LocalAxes } from './tables/Axes.js';
import { partitionPreferredSign, e6PreferredSigns, type PreferredSign } from './PreferredSigns.js';
import { longestperm, type Word } from '../../../coxeter/Coxeter.js';
import type { CosetFactor, LocalExtension, LocalModel, LocalProvider } from './Context.js';
import type { WeylPreferredLabel } from './Types.js';

/** Identity or inner opposition, with the exact native preferred sign. */
export function baseLocal(
  factor: CosetFactor,
  family: Extract<WeylPreferredLabel['family'], 'split' | '2A' | '2E6'>,
  longest: boolean,
  signs?: readonly PreferredSign[],
): LocalProvider {
  const cache = new Map<bigint, LocalExtension>();
  let axes: Promise<LocalAxes> | undefined;
  let word: Word = [];
  if (longest) {
    word = factor.algebra.group.permtoword(longestperm(factor.algebra.group));
  }
  return {
    axes(): Promise<LocalAxes> {
      return (axes ??= import('./tables/Ordinary.js').then((m) =>
        m.ordinaryAxes(factor, family, word),
      ));
    },
    extension(index: bigint): LocalExtension {
      const previous = cache.get(index);
      if (previous !== undefined) {
        return previous;
      }
      const row = factor.table.row(index);
      let sign = 1n;
      if (signs !== undefined) {
        sign = BigInt(signs[Number(index)]);
      } else if (longest) {
        if (row.parameter.family !== 'A') {
          throw new Error('A preferred extension needs a partition');
        }
        sign = BigInt(partitionPreferredSign(row.parameter.partition));
      }
      let model: Promise<LocalModel> | undefined;
      const result: LocalExtension = {
        family,
        label: row.label,
        degree: row.degree,
        trace(input: Word): bigint {
          return sign * factor.table.value(index, factor.table.classOf([...input, ...word]));
        },
        model(): Promise<LocalModel> {
          return (model ??= (async () => {
            const { heckeRepresentation } = await import('../../representation/Dispatcher.js');
            const ordinary = await heckeRepresentation(factor.algebra, index);
            return {
              dimension: ordinary.dimension,
              generator: (s: number, j: number) => columnMap(ordinary.column([s], j)),
              phi: (j: number) => columnMap(ordinary.column(word, j), sign),
            };
          })());
        },
      };
      cache.set(index, result);
      return result;
    },
  };
}

/** E6's a-values are the negatives of the existing native Schur valuations. */
export async function e6Local(factor: CosetFactor): Promise<LocalProvider> {
  const signs = await e6PreferredSigns();
  return baseLocal(factor, '2E6', true, signs);
}
