import { safeNumber } from '../../algebra/Rational.js';
import type { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { WeylCharacterTable } from '../weyl/Types.js';
import { typeASchurElement } from '../characters/TypeASchurElements.js';
import { typeBSchurElement } from '../characters/TypeBSchurElements.js';
import { typeDSchurElement } from '../characters/TypeDSchurElements.js';

export type IndexedSchur = (row: bigint) => P;
/** Reuse single-row hook formulas. Selecting a classical row never enumerates
 * its partition catalog or loads another family's exceptional table. */
export async function indexedSchur(
  algebra: HeckeAlgebra,
  ordinary: WeylCharacterTable,
): Promise<IndexedSchur> {
  const family = ordinary.family,
    frame = algebra.group.cartantype[0]?.[1] ?? [];
  if (family === 'A') {
    return (i) => {
      const p = ordinary.row(i).parameter;
      if (p.family !== 'A') {
        throw new Error('Expected an A Schur label');
      }
      return typeASchurElement(algebra, p.partition);
    };
  }
  if (family === 'B') {
    return (i) => {
      const p = ordinary.row(i).parameter;
      if (p.family !== 'B') {
        throw new Error('Expected a B Schur label');
      }
      return typeBSchurElement(
        p.bipartition,
        algebra.parameters[frame[0]],
        algebra.parameters[frame[1]],
      );
    };
  }
  if (family === 'D') {
    return (i) => {
      const p = ordinary.row(i).parameter;
      if (p.family !== 'D') {
        throw new Error('Expected a D Schur label');
      }
      if (p.degeneracy === undefined) {
        return typeDSchurElement({ partitions: p.bipartition }, algebra.parameters[frame[0]]);
      }
      return typeDSchurElement(
        { partitions: p.bipartition, degeneracy: p.degeneracy },
        algebra.parameters[frame[0]],
      );
    };
  }
  const { exceptionalHeckeProvider } = await import('../characters/ExceptionalProvider.js');
  const provider = await exceptionalHeckeProvider(algebra);
  return (i) => provider.schurElement(safeNumber(i));
}
