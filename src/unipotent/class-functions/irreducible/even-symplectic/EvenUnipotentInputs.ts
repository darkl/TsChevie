import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { UnipotentClasses } from '../../../green/UnipotentClasses.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import type { SymbolicValueTable } from '../../../green/ValueTableTypes.js';
import { LusztigTable } from '../../../levi/lusztig/Lusztig.js';
import type { UnipotentCharacterParameter } from '../../../UnipotentCharacterTypes.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { rationalLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { evenSymplecticLevi, evenLeviRow } from './EvenLeviModels.js';

const tables = new Map<string, SymbolicValueTable>();

function localTable(
  kind: 'sp' | 'gl' | 'u',
  size: number,
  characteristic: 0 | 2 = 2,
): SymbolicValueTable {
  const key = kind + size + ':' + characteristic;
  let table = tables.get(key);
  if (table === undefined) {
    let dimension = size;
    if (kind === 'sp') {
      dimension *= 2;
    }
    table = unipotentValues(new UnipotentClasses(rootdatum(kind, dimension), characteristic));
    tables.set(key, table);
  }
  return table;
}

/** Full unipotent column, including every nonprincipal block, in catalog row order. */
export function evenSpUnipotentColumn(
  rank: number,
  label: string,
  characteristic: 0 | 2 = 2,
): readonly ValuePolynomial[] {
  const table = localTable('sp', rank, characteristic);
  const column = table.columnNames.indexOf(label);
  if (column < 0) {
    throw new RangeError('Select an exact rational Sp label in this characteristic');
  }
  return Object.freeze(table.scalar.map((row) => row[column]));
}

/** Induce a residual Sp character and the allocated torus cycles into one fixed eigenspace. */
export function localSymplecticInduction(
  rank: number,
  residual: number,
  characterIndex: number,
  cycles: readonly RelativeSignedCycle[],
  label: string,
  characteristic: 0 | 2 = 2,
): ValuePolynomial {
  const factors = cycles.map((cycle) => ({ size: 1, degree: cycle.length, sign: cycle.sign }));
  const table = evenSymplecticLevi(rank, residual, factors);
  const row = evenLeviRow(
    table,
    residual,
    characterIndex,
    factors.map(() => [1]),
  );
  const values = evenSpUnipotentColumn(rank, label, characteristic);
  return polynomialCombination(values.map((value, i) => [value, table.scalar[row][i]] as const));
}

function permutationWord(input: readonly number[]): readonly number[] {
  const p = [...input],
    word: number[] = [];
  for (let last = p.length - 1; last >= 0; last--) {
    let at = p.indexOf(last);
    while (at < last) {
      [p[at], p[at + 1]] = [p[at + 1], p[at]];
      word.push(at++);
    }
  }
  return word;
}

const typeACache = new Map<string, LusztigTable>();

/** Type-A Levi with its true return permutation, including ambient unitary reversal. */
export function typeATorusLevi(
  size: number,
  residual: number,
  cycles: readonly number[],
  unitary: boolean,
): LusztigTable {
  const key = JSON.stringify([size, residual, cycles, unitary]);
  let table = typeACache.get(key);
  if (table !== undefined) {
    return table;
  }
  const permutation = Array.from({ length: size }, (_, i) => i);
  if (unitary) {
    for (let i = 0; i < residual; i++) {
      permutation[i] = residual - 1 - i;
    }
  }
  let offset = residual;
  for (const length of cycles) {
    for (let i = 0; i < length; i++) {
      permutation[offset + i] = offset + ((i + 1) % length);
    }
    offset += length;
  }
  if (offset !== size) {
    throw new Error('A local type-A torus allocation must fill its factor');
  }
  const image = [...permutation];
  if (unitary) {
    for (let i = 0; i < size; i++) {
      image[i] = size - 1 - image[i];
    }
  }
  const roots = Array.from({ length: Math.max(0, residual - 1) }, (_, i) => i);
  let group: RootDatum | RootDatumCoset;
  if (unitary) {
    group = rootdatum('u', size);
  } else {
    group = rootdatum('gl', size);
  }
  table = new LusztigTable(group, roots, permutationWord(image));
  typeACache.set(key, table);
  return table;
}

/** Select a type-A source row by its partition tuple, in the actual rational-factor order. */
export function typeARow(table: LusztigTable, partitions: readonly (readonly number[])[]): number {
  // Central tori have one unipotent row, irrespective of their lattice splitting.
  const nontrivial = (parts: readonly number[]): boolean => parts.reduce((a, b) => a + b, 0) > 1;
  const key = JSON.stringify(partitions.filter(nontrivial));
  const row = table.sourceCharacters.findIndex(
    (c) =>
      c.parameter.kind === 'product' &&
      JSON.stringify(
        c.parameter.factors
          .map((p) => {
            if (p.kind !== 'partition') {
              throw new Error('Type-A Levi factors require partition parameters');
            }
            return p.parts;
          })
          .filter(nontrivial),
      ) === key,
  );
  if (row < 0) {
    throw new Error('Missing type-A source partition tuple');
  }
  return row;
}

/** Evaluate one type-A unipotent parameter in a local induction, then substitute q^degree. */
export function localLinearInduction(
  degree: number,
  sign: 1 | -1,
  partition: readonly number[],
  residual: readonly number[],
  cycles: readonly RelativeSignedCycle[],
): ValuePolynomial {
  const size = partition.reduce((sum, part) => sum + part, 0);
  if (size === 1) {
    return ONE;
  }
  const remaining = residual.reduce((sum, part) => sum + part, 0);
  const table = typeATorusLevi(
    size,
    remaining,
    cycles.map((c) => c.length),
    sign === -1,
  );
  const source: (readonly number[])[] = [];
  if (remaining > 0) {
    source.push(residual);
  }
  source.push(...cycles.map(() => [1]));
  const row = typeARow(table, source);
  let form: 'u' | 'gl' = 'gl';
  if (sign === -1) {
    form = 'u';
  }
  const values = localTable(form, size);
  const column = values.columnPartitions.findIndex(
    (p) => JSON.stringify(p) === JSON.stringify(partition),
  );
  if (column < 0) {
    throw new Error('Missing type-A unipotent partition');
  }
  const value = polynomialCombination(
    values.scalar.map((v, i) => [v[column], table.scalar[row][i]] as const),
  );
  return rationalLeviPolynomialPower(value, degree);
}

/** Recover the tensor factors in the same order as the Levi matrix's source rows. */
export function sourceParameters(
  table: LusztigTable,
  row: number,
): readonly UnipotentCharacterParameter[] {
  const source = table.sourceCharacters[row].parameter;
  if (source.kind !== 'product') {
    throw new Error('A rational Levi source requires tensor parameters');
  }
  return source.factors;
}
