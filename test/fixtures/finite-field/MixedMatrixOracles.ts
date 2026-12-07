// Independent finite matrix actions; no root-datum or unipotent provider imports.
import assert from 'node:assert/strict';
import { digits, type FixtureField } from './FiniteField.ts';
import { determinant, identity, inverse, product } from './MatrixClasses.ts';

export type MatrixRows = readonly (readonly number[])[];

export interface MatrixOrbit {
  readonly members: readonly number[][][];
  readonly centralizerOrder: number;
}

export function linearMatrices(
  field: FixtureField,
  determinantOne: boolean = false,
  unitaryPower?: number,
): number[][][] {
  const result: number[][][] = [];
  for (let code = 0; code < field.size ** 4; code++) {
    const entries = digits(code, field.size, 4);
    const A = [entries.slice(0, 2), entries.slice(2)];
    const det = determinant(A, field);
    if (det === 0 || (determinantOne && det !== 1)) {
      continue;
    }
    if (unitaryPower !== undefined) {
      const adjoint = A.map((_, i) => A.map((row) => field.pow(row[i], unitaryPower)));
      if (JSON.stringify(product(A, adjoint, field)) !== JSON.stringify(identity(2))) {
        continue;
      }
    }
    result.push(A);
  }
  return result;
}

export function matrixOrbits(
  group: readonly MatrixRows[],
  seeds: readonly MatrixRows[],
  field: FixtureField,
): MatrixOrbit[] {
  const conjugators = group.map((A) => ({ A, inverse: inverse(A, field) }));
  const seen = new Set<string>();
  const result: MatrixOrbit[] = [];
  for (const seed of seeds) {
    if (seen.has(JSON.stringify(seed))) {
      continue;
    }
    const members = new Map<string, number[][]>();
    for (const g of conjugators) {
      const image = product(product(g.A, seed, field), g.inverse, field);
      const key = JSON.stringify(image);
      members.set(key, image);
      seen.add(key);
    }
    assert.equal(group.length % members.size, 0);
    result.push({ members: [...members.values()], centralizerOrder: group.length / members.size });
  }
  assert(seeds.every((A) => seen.has(JSON.stringify(A))));
  return result;
}

/** A two-dimensional unipotent matrix is I or has trace two and determinant one. */
export function unipotentMatrices(group: readonly MatrixRows[], field: FixtureField): MatrixRows[] {
  return group.filter(
    (A) => determinant(A, field) === 1 && field.add(A[0][0], A[1][1]) === 2 % field.prime,
  );
}

export function unipotentPartition(A: MatrixRows): number[] {
  if (JSON.stringify(A) === JSON.stringify(identity(2))) {
    return [1, 1];
  }
  return [2];
}

export function blocks(A: MatrixRows, B: MatrixRows, exchange: boolean): number[][] {
  const result = Array.from({ length: 4 }, () => Array<number>(4).fill(0));
  let left = 0;
  let right = 2;
  if (exchange) {
    left = 2;
    right = 0;
  }
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      result[i][j + left] = A[i][j];
      result[i + 2][j + right] = B[i][j];
    }
  }
  return result;
}

/** Exact PGL4(3) centralizer: (GL2 x GL2) semidirect C2, modulo common scalars. */
export function projectiveBlockControl(field: FixtureField): {
  centralizerOrder: bigint;
  orbits: { members: string[]; stabilizerOrder: string }[];
} {
  const linear = linearMatrices(field);
  const unipotent = unipotentMatrices(linear, field);
  const connected = linear.flatMap((A) => linear.map((B) => blocks(A, B, false)));
  const normalizer = [
    ...connected,
    ...linear.flatMap((A) => linear.map((B) => blocks(A, B, true))),
  ];
  const seeds = unipotent.flatMap((A) => unipotent.map((B) => blocks(A, B, false)));
  const key = (A: MatrixRows): string =>
    JSON.stringify([
      [
        unipotentPartition(A.slice(0, 2).map((row) => row.slice(0, 2))),
        unipotentPartition(A.slice(2).map((row) => row.slice(2))),
      ],
      0,
    ]);
  const local = matrixOrbits(connected, seeds, field);
  assert.equal(local.length, 4);
  const classes = matrixOrbits(normalizer, seeds, field);
  assert.equal(classes.length, 3);
  const orbits = classes.map((cl) => {
    const members = [...new Set(cl.members.map(key))].sort();
    assert.equal(2 % members.length, 0);
    return { members, stabilizerOrder: String(2 / members.length) };
  });
  assert.deepEqual(
    classes.map((cl) => cl.members.length).sort((a, b) => a - b),
    [1, 16, 64],
  );
  return { centralizerOrder: BigInt(normalizer.length / (field.size - 1)), orbits };
}
