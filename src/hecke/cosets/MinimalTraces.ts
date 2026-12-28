import { safeNumber } from '../../algebra/Rational.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type {
  HeckeFactorOptions,
  HeckeFactorParameter,
} from '../characters/HeckeCharacterTypes.js';
import type { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { WeylCharacterTable } from '../weyl/Types.js';
import { typeACharacterEvaluator } from '../characters/TypeACharacterValues.js';
import { typeBCharacterEvaluator } from '../characters/TypeBCharacterValues.js';
import { typeDCharacterEvaluator } from '../characters/TypeDCharacterProvider.js';
import type { EvenSignedParameter } from '../../unipotent/classical/characters/ClassicalSymbols.js';

export type MinimalTrace = (row: bigint, column: bigint) => P;
function even(p: HeckeFactorParameter): EvenSignedParameter {
  if (p.family !== 'D') {
    throw new Error('Expected an ordinary D parameter');
  }
  if (p.degeneracy === undefined) {
    return { partitions: p.bipartition };
  }
  return { partitions: p.bipartition, degeneracy: p.degeneracy };
}
/** Entrywise existing providers, without constructing classical character catalogs. */
export async function minimalTraces(
  algebra: HeckeAlgebra,
  ordinary: WeylCharacterTable,
  options: HeckeFactorOptions,
): Promise<MinimalTrace> {
  const frame = algebra.group.cartantype[0]?.[1] ?? [],
    family = ordinary.family;
  if (family === 'A') {
    const [a, b] = algebra.parameters[0];
    const entry = typeACharacterEvaluator(a, b);
    return (i: bigint, j: bigint): P => {
      const row = ordinary.row(i).parameter,
        column = ordinary.column(j).parameter;
      if (row.family !== 'A' || column.family !== 'A') {
        throw new Error('Expected A trace labels');
      }
      return entry(row.partition, column.partition);
    };
  }
  if (family === 'B') {
    const entry = typeBCharacterEvaluator(
      algebra.parameters[frame[0]],
      algebra.parameters[frame[1]],
    );
    return (i: bigint, j: bigint): P => {
      const row = ordinary.row(i).parameter,
        column = ordinary.column(j).parameter;
      if (row.family !== 'B' || column.family !== 'B') {
        throw new Error('Expected B trace labels');
      }
      return entry(row.bipartition, column.bipartition);
    };
  }
  if (family === 'D') {
    const entry = typeDCharacterEvaluator(...algebra.parameters[frame[0]]);
    return (i: bigint, j: bigint): P => {
      const row = ordinary.row(i).parameter,
        column = ordinary.column(j).parameter;
      if (row.family === 'product' || column.family === 'product') {
        throw new Error('Expected a connected D trace');
      }
      return entry(even(row), even(column));
    };
  }
  const { exceptionalHeckeProvider } = await import('../characters/ExceptionalProvider.js');
  const provider = await exceptionalHeckeProvider(algebra, options);
  return (i: bigint, j: bigint): P => {
    if (provider.value !== undefined) {
      return provider.value(safeNumber(i), safeNumber(j));
    }
    return provider.values()[safeNumber(i)][safeNumber(j)];
  };
}
