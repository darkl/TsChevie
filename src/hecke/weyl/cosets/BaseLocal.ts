import type { LocalAxes } from './tables/Axes.js';
// Preferred longest-element extensions: MIT Chevie.jl weyl2a.jl and weyl2e6.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { longestperm, type Word } from '../../../coxeter/Coxeter.js';
import type { HeckeRepresentationColumn } from '../../representation/Types.js';
import type { Column } from '../../representation/MatrixAction.js';
import type { CosetFactor, LocalExtension, LocalModel, LocalProvider } from './Context.js';
import type { WeylPreferredLabel } from './Types.js';

/** Reuse the indexed column format without asking for a dense matrix. */
export function columnMap(column: HeckeRepresentationColumn, sign: bigint = 1n): Column {
  return new Map(column.map(({ row, coefficient }) => [row, coefficient.mul(sign)]));
}

/** Identity or inner opposition, with the exact native preferred sign. */
export function baseLocal(
  factor: CosetFactor,
  family: Extract<WeylPreferredLabel['family'], 'split' | '2A' | '2E6'>,
  longest: boolean,
  signs?: readonly bigint[],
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
        sign = signs[Number(index)];
      } else if (longest) {
        if (row.parameter.family !== 'A') {
          throw new Error('A preferred extension needs a partition');
        }
        const b = row.parameter.partition.reduce((n, p, i) => n + BigInt(p) * BigInt(i), 0n);
        if (b % 2n !== 0n) {
          sign = -1n;
        }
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
  const { e6SchurModels } = await import('../../characters/e6/E6SchurData.js');
  const signs = e6SchurModels.map((m) => (m.valuation % 2 === 0 ? 1n : -1n));
  return baseLocal(factor, '2E6', true, signs);
}
