// Ordered models and products as in MIT Chevie.jl HeckeAlgebras.jl:622–658.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { safeNumber } from '../../algebra/Rational.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeCharacterTable } from '../characters/HeckeCharacterTable.js';
import type {
  HeckeCharacterTableOptions,
  HeckeTableIndex,
} from '../characters/HeckeCharacterTypes.js';
import { heckeFactors, type HeckeFactor } from '../characters/products/Factors.js';
import { factorIndices, tableIndex } from '../characters/products/TableIndex.js';
import type { StoredWGraph } from '../wgraphs/Catalog.js';
import { graphRoot } from '../wgraphs/Root.js';
import { wGraphRepresentation, type WGraphRepresentation } from '../wgraphs/Representation.js';
import { defaultTable } from './Character.js';
import { tensorModel, type HeckeProductModel } from './Tensor.js';
import type {
  IndexedHeckeRepresentation,
  HeckeRepresentationMatrix,
  HeckeRepresentationCharacter,
} from './Types.js';
import { spechtRepresentation, type SpechtRepresentation } from './type-a/Specht.js';
import { indexedPartitions } from './type-a/Partitions.js';

/** A single ordered generic model, with the empty diagram included in type A. */
export type ConnectedHeckeModel =
  | (SpechtRepresentation & { readonly kind: 'specht'; readonly index: bigint })
  | (WGraphRepresentation & {
      readonly kind: 'wgraph';
      readonly index: bigint;
      readonly label: string;
      readonly graph: StoredWGraph;
      readonly parameter: StoredWGraph['parameter'];
    });

/** The index is always the exact zero-based flat row of the generic character. */
export type HeckeModel = ConnectedHeckeModel | HeckeProductModel;

/** Forward methods explicitly. Spreading an action would eagerly read all dense generators. */
function indexed<T>(
  action: IndexedHeckeRepresentation,
  index: bigint,
  metadata: T,
): IndexedHeckeRepresentation & T & { readonly index: bigint } {
  return Object.freeze({
    ...metadata,
    index,
    algebra: action.algebra,
    dimension: action.dimension,
    get generators(): readonly HeckeRepresentationMatrix[] {
      return action.generators;
    },
    generator: action.generator,
    matrix: action.matrix,
    column: action.column,
    trace: action.trace,
    character(table?: HeckeCharacterTable): HeckeRepresentationCharacter {
      const result = action.character(table);
      if (result.constituents.length !== 1 || BigInt(result.constituents[0]) !== index) {
        throw new Error(
          'The selected model and ordered character table use incompatible splitting choices',
        );
      }
      return result;
    },
  });
}

interface Provider {
  readonly size: number;
  select(row: number): Promise<ConnectedHeckeModel>;
}

/** Validate choices synchronously. Imported graph literals depend only on the checked row. */
function provider({ algebra, options }: HeckeFactor): Provider {
  const [family] = algebra.group.cartantype[0] ?? ['A'];
  if (family === 'A') {
    const partitions = indexedPartitions(algebra.group.rank.length + 1);
    return {
      size: partitions.size,
      async select(row: number): Promise<ConnectedHeckeModel> {
        const action = spechtRepresentation(algebra, partitions.at(row));
        return indexed(action, BigInt(row), {
          kind: 'specht' as const,
          label: action.label,
          parameter: action.parameter,
          tableau: action.tableau,
        });
      },
    };
  }
  if (family !== 'F' && family !== 'E') {
    throw new RangeError('No indexed Hecke representation provider for type ' + family);
  }
  const rootParameter = graphRoot(algebra, options.rootParameter);
  return {
    size: safeNumber(defaultTable(algebra).size),
    async select(row: number): Promise<ConnectedHeckeModel> {
      const { loadIrreducibleWGraph } = await import('../wgraphs/LazyCatalog.js');
      const graph = await loadIrreducibleWGraph(algebra.group, row);
      const action = wGraphRepresentation(algebra, graph, { rootParameter });
      return indexed(action, BigInt(row), {
        kind: 'wgraph' as const,
        graph,
        label: graph.label,
        parameter: graph.parameter,
        rootParameter,
        convention: action.convention,
      });
    },
  };
}

/**
 * Select a generic model by its ordered character row, last component fastest.
 * Type A uses polynomial Specht modules. F4 and E6–E8 use stored graphs,
 * requiring equal ordered parameters within each graph and an exact square
 * root r of −ab (rootParameter). Factors may choose independently. The empty
 * diagram accepts 0 or []. Selection never requests a dense generator matrix.
 * At singular parameters the row still refers to the generic model.
 * @throws RangeError for unsupported factors, invalid rows or unusable roots.
 */
export async function heckeRepresentation(
  algebra: HeckeAlgebra,
  row: HeckeTableIndex,
  options: HeckeCharacterTableOptions = {},
): Promise<HeckeModel> {
  const parts = heckeFactors(algebra, options);
  const providers = parts.map(provider);
  const sizes = algebra.group.cartantype.map((_, k) => providers[k].size);
  const size = sizes.reduce((n, d) => n * BigInt(d), 1n);
  const index = tableIndex(row, sizes, size);
  if (parts.length === 1) {
    return providers[0].select(Number(index));
  }
  const indices = factorIndices(index, sizes);
  const models = await Promise.all(providers.map((p, k) => p.select(indices[k])));
  return tensorModel(
    algebra,
    index,
    indices,
    size,
    models.map((model, k) => Object.freeze({ model, generators: parts[k].generators })),
  );
}
