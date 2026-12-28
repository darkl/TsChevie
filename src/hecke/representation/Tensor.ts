// Kronecker convention of MIT Chevie.jl HeckeAlgebras.jl:622–658.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { safeNumber } from '../../algebra/Rational.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import {
  heckeCharacterTable,
  type HeckeCharacterTable,
} from '../characters/HeckeCharacterTable.js';
import type { HeckeProductParameter } from '../characters/HeckeCharacterTypes.js';
import { productRow } from '../characters/products/Factors.js';
import { arrayLength, factorIndices } from '../characters/products/TableIndex.js';
import { orderedCharacter } from './Character.js';
import type { ConnectedHeckeModel } from './Dispatcher.js';
import { indexedAction, representation, type Column, type IndexedAction } from './MatrixAction.js';
import type { HeckeRepresentationCharacter, IndexedHeckeRepresentation } from './Types.js';

/** Local generator j acts at the ambient simple generator generators[j]. */
export interface HeckeModelFactor {
  readonly model: ConnectedHeckeModel;
  readonly generators: Word;
}

/** Tensor product in cartantype order. Basis vectors and table rows both use last-factor-fastest order. */
export interface HeckeProductModel extends IndexedHeckeRepresentation {
  readonly kind: 'product';
  readonly index: bigint;
  readonly label: string;
  readonly parameter: HeckeProductParameter;
  readonly factors: readonly HeckeModelFactor[];
}

function tensorAction(
  algebra: HeckeAlgebra,
  dimension: number,
  factors: readonly HeckeModelFactor[],
): IndexedAction {
  const sizes = factors.map((f) => f.model.dimension);
  type Step = readonly [factor: number, generator: number];
  const owner = Array<Step>(algebra.group.rank.length);
  for (const [k, f] of factors.entries()) {
    for (const [local, s] of f.generators.entries()) {
      owner[s] = [k, local];
    }
  }
  function restrict(steps: readonly Step[]): readonly Word[] {
    const words = factors.map((): number[] => []);
    for (const [k, local] of steps) {
      words[k].push(local);
    }
    return words;
  }
  function column(steps: readonly Step[], source: number): Column {
    const words = restrict(steps);
    const indices = factorIndices(BigInt(source), sizes);
    let entries = new Map([[0, P.of(1)]]);
    for (const [k, { model }] of factors.entries()) {
      const image = model.column(words[k], indices[k]);
      const next = new Map<number, P>();
      for (const [i, x] of entries) {
        for (const { row, coefficient } of image) {
          next.set(i * model.dimension + row, x.mul(coefficient));
        }
      }
      entries = next;
      if (entries.size === 0) {
        break;
      }
    }
    return entries;
  }
  function trace(steps: readonly Step[]): P {
    const words = restrict(steps);
    return factors.reduce((x, { model }, k) => x.mul(model.trace(words[k])), P.of(1));
  }
  return indexedAction(algebra, dimension, owner, column, trace);
}

/** A class trace uses only matrix actions exactly when each component does.
 * Reuse each local character once, preserving any E8 separating certificate. */
function tensorCharacter(
  table: HeckeCharacterTable,
  index: bigint,
  factors: readonly HeckeModelFactor[],
): HeckeRepresentationCharacter {
  const count = arrayLength(table.size);
  const characters = factors.map((f) => f.model.character());
  let matrixColumns: number[] | undefined;
  if (characters.some((c) => c.matrixColumns !== undefined)) {
    matrixColumns = [];
  }
  const values = Array.from({ length: count }, (_, j) => {
    const column = factorIndices(BigInt(j), table.factorSizes);
    if (
      matrixColumns !== undefined &&
      characters.every(
        (c, k) => c.matrixColumns === undefined || c.matrixColumns.includes(column[k]),
      )
    ) {
      matrixColumns.push(j);
    }
    return characters.reduce((x, c, k) => x.mul(c.values[column[k]]), P.of(1));
  });
  return orderedCharacter(table, Number(index), values, matrixColumns);
}

/** Assemble the chosen components. The product table is needed only for character(). */
export function tensorModel(
  algebra: HeckeAlgebra,
  index: bigint,
  indices: readonly number[],
  size: bigint,
  factors: readonly HeckeModelFactor[],
): HeckeProductModel {
  const models = factors.map((f) => f.model);
  const row = productRow(indices, models);
  const dimension = safeNumber(models.reduce((n, m) => n * BigInt(m.dimension), 1n));
  const action = tensorAction(algebra, dimension, factors);
  let table: HeckeCharacterTable | undefined;
  function tableFor(): HeckeCharacterTable {
    arrayLength(size);
    return (table ??= heckeCharacterTable(algebra, {
      factors: models.map((m) => {
        if (m.kind === 'wgraph') {
          return { rootParameter: m.rootParameter };
        }
        if (m.kind === 'explicit' && m.rootProduct !== undefined) {
          return { rootProduct: m.rootProduct };
        }
        return {};
      }),
    }));
  }
  return representation(
    algebra,
    dimension,
    {
      kind: 'product' as const,
      index,
      ...row,
      factors: Object.freeze(factors),
      column: action.column,
    },
    action,
    {
      resolve(target: HeckeCharacterTable): HeckeRepresentationCharacter {
        return tensorCharacter(target, index, factors);
      },
    },
    tableFor,
  );
}
