import { freezeMatrix, type Matrix } from '../../../algebra/Matrix.js';

const partitionCache = new Map<number, Matrix>();

/** CHEVIE's increasing lexicographic partition order: identity cycle type first. */
export function integerPartitions(n: number): Matrix {
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new RangeError('Partition size must be a nonnegative safe integer');
  }

  const cached = partitionCache.get(n);

  if (cached) {
    return cached;
  }

  const result: number[][] = [];

  const visit = (remaining: number, largest: number, prefix: number[]): void => {
    if (remaining === 0) {
      result.push(prefix);

      return;
    }

    for (let part = Math.min(largest, remaining); part >= 1; part--) {
      visit(remaining - part, part, [...prefix, part]);
    }
  };

  visit(n, n, []);
  const partitions = freezeMatrix(result.reverse());
  partitionCache.set(n, partitions);

  return partitions;
}

export function factorial(n: number): bigint {
  let result = 1n;

  for (let i = 2; i <= n; i++) {
    result *= BigInt(i);
  }

  return result;
}

export function partitionCentralizer(partition: readonly number[]): bigint {
  const counts = new Map<number, number>();

  for (const part of partition) {
    counts.set(part, (counts.get(part) ?? 0) + 1);
  }

  let result = 1n;

  for (const [part, count] of counts) {
    result *= BigInt(part) ** BigInt(count) * factorial(count);
  }

  return result;
}

export function partitionStatistic(partition: readonly number[]): number {
  return partition.reduce((sum, part, i) => sum + i * part, 0);
}

const characterCache = new Map<string, bigint>();

function ribbonHeight(outer: readonly number[], inner: readonly number[]): number | undefined {
  const cells = new Set<string>(),
    rows = new Set<number>();

  for (let i = 0; i < outer.length; i++) {
    if ((inner[i] ?? 0) > outer[i]) {
      return undefined;
    }

    for (let j = inner[i] ?? 0; j < outer[i]; j++) {
      cells.add(`${i},${j}`);
      rows.add(i);
    }
  }

  if (cells.size === 0) {
    return undefined;
  }

  for (const cell of cells) {
    const [i, j] = cell.split(',').map(Number);

    if (
      cells.has(`${i + 1},${j}`) &&
      cells.has(`${i},${j + 1}`) &&
      cells.has(`${i + 1},${j + 1}`)
    ) {
      return undefined;
    }
  }

  const start = cells.values().next().value!,
    reached = new Set([start]),
    queue = [start];

  for (const cell of queue) {
    const [i, j] = cell.split(',').map(Number);

    for (const neighbor of [`${i - 1},${j}`, `${i + 1},${j}`, `${i},${j - 1}`, `${i},${j + 1}`]) {
      if (cells.has(neighbor) && !reached.has(neighbor)) {
        reached.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  if (reached.size === cells.size) {
    return rows.size;
  } else {
    return undefined;
  }
}

const hookCache = new Map<
  string,
  readonly { readonly inner: readonly number[]; readonly height: number }[]
>();

export function rimHooks(
  outer: readonly number[],
  length: number,
): readonly { readonly inner: readonly number[]; readonly height: number }[] {
  if (!Number.isSafeInteger(length) || length < 1) {
    throw new RangeError('Hook length must be a positive safe integer');
  }

  const remaining = outer.reduce((s, x) => s + x, 0) - length;

  if (remaining < 0) {
    return [];
  }

  const key = `${outer.join(',')}:${length}`,
    cached = hookCache.get(key);

  if (cached) {
    return cached;
  }

  const hooks = [];

  for (const inner of integerPartitions(remaining)) {
    if (inner.length > outer.length) {
      continue;
    }

    const height = ribbonHeight(outer, inner);

    if (height !== undefined) {
      hooks.push(Object.freeze({ inner, height }));
    }
  }

  const result = Object.freeze(hooks);
  hookCache.set(key, result);

  return result;
}

/** Murnaghan–Nakayama from border strips, independently of stored character tables. */
export function symmetricCharacter(
  partition: readonly number[],
  cycles: readonly number[],
): bigint {
  if (cycles.length === 0) {
    if (partition.length !== 0) {
      return 0n;
    } else {
      return 1n;
    }
  }

  const key = `${partition.join(',')}|${cycles.join(',')}`,
    cached = characterCache.get(key);

  if (cached !== undefined) {
    return cached;
  }

  let result = 0n;

  for (const { inner, height } of rimHooks(partition, cycles[0])) {
    let sign = -1n;

    if (height % 2 !== 0) {
      sign = 1n;
    }

    result += sign * symmetricCharacter(inner, cycles.slice(1));
  }

  characterCache.set(key, result);

  return result;
}

export interface SymmetricCharacterData {
  readonly partitions: Matrix;
  readonly characters: readonly (readonly bigint[])[];
  readonly classSizes: readonly bigint[];
  readonly order: bigint;
}
const dataCache = new Map<number, SymmetricCharacterData>();

export function symmetricCharacterData(n: number): SymmetricCharacterData {
  const cached = dataCache.get(n);

  if (cached) {
    return cached;
  }

  const partitions = integerPartitions(n),
    order = factorial(n);
  const result = Object.freeze({
    partitions,
    order,
    characters: Object.freeze(
      partitions.map((partition) =>
        Object.freeze(partitions.map((cycles) => symmetricCharacter(partition, cycles))),
      ),
    ),
    classSizes: Object.freeze(
      partitions.map((partition) => order / partitionCentralizer(partition)),
    ),
  });
  dataCache.set(n, result);

  return result;
}
