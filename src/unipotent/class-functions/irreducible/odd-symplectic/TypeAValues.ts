import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import { UnipotentClasses } from '../../../green/UnipotentClasses.js';
import type { SymbolicValueTable } from '../../../green/ValueTableTypes.js';
import { rationalLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';

const cache = new Map<string, SymbolicValueTable>();

/** Evaluate an actual GL/U unipotent row on its partition, over the primary's return field. */
export function primaryUnipotentValue(
  degree: number,
  sign: 1 | -1,
  partition: readonly number[],
  character: readonly number[],
): ValuePolynomial {
  const size = partition.reduce((a, b) => a + b, 0);
  if (size === 1) {
    return ONE;
  }
  let kind: 'gl' | 'u' = 'gl';
  if (sign === -1) {
    kind = 'u';
  }
  const key = kind + size;
  let table = cache.get(key);
  const group = rootdatum(kind, size);
  if (table === undefined) {
    table = unipotentValues(new UnipotentClasses(group, 0));
    cache.set(key, table);
  }
  const column = table.columnPartitions.findIndex(
    (parts) => JSON.stringify(parts) === JSON.stringify(partition),
  );
  const row = unipotentCharacters(group).characters.findIndex(
    (c) =>
      c.parameter.kind === 'partition' &&
      JSON.stringify(c.parameter.parts) === JSON.stringify(character),
  );
  if (column < 0 || row < 0) {
    throw new Error('Missing a full type-A unipotent partition');
  }
  return rationalLeviPolynomialPower(table.scalar[row][column], degree);
}
