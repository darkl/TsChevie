import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';

// Independent F2 model: columns act on (e1,e2,f1,f2). The four simple root
// elements generate Sp4(2); its action on the six odd quadratic forms is S6.
const identity = [1, 2, 4, 8];
const alpha = [1, 3, 12, 8];
const beta = [1, 2, 4, 10];
const generators = [alpha, beta, [3, 2, 4, 12], [1, 10, 4, 8]];
function apply(columns: number[], x: number) {
  let y = 0;
  for (let i = 0; i < 4; i++) {
    if ((x & (1 << i)) !== 0) {
      y ^= columns[i];
    }
  }
  return y;
}
function multiply(a: number[], b: number[]) {
  return b.map((x) => apply(a, x));
}
function dot(a: number, b: number) {
  let value = a & b,
    result = 0;
  while (value !== 0) {
    result ^= value & 1;
    value >>= 1;
  }
  return result;
}
function quadratic(a: 0 | number, x: number) {
  return ((x & 1) * ((x >> 2) & 1)) ^ (((x >> 1) & 1) * ((x >> 3) & 1)) ^ dot(a, x);
}
const forms = Array.from({ length: 16 }, (_, i) => i).filter((a) => quadratic(0, a) === 1);
function permutation(g: number[]) {
  return forms.map((a) => forms.indexOf(g.reduce((b, x, i) => b | (quadratic(a, x) << i), 0)));
}
function cycleType(p: number[]) {
  const seen = new Set<number>(),
    cycles = [];
  for (let i = 0; i < p.length; i++) {
    if (seen.has(i)) {
      continue;
    }
    let j = i,
      size = 0;
    while (!seen.has(j)) {
      seen.add(j);
      size++;
      j = p[j];
    }
    cycles.push(size);
  }
  return cycles.sort((a, b) => b - a);
}
/** Cycle lengths on odd forms in the fixture's e1,e2,f1,f2 basis. */
export function sp4Cycle(columns: number[]) {
  return cycleType(permutation(columns));
}
function polar(x: number, y: number) {
  return quadratic(0, x ^ y) ^ quadratic(0, x) ^ quadratic(0, y);
}
function imageSize(g: number[]) {
  return new Set(Array.from({ length: 16 }, (_, x) => apply(g, x))).size;
}
export const sp4CycleTypes = [
  [1, 1, 1, 1, 1, 1],
  [2, 1, 1, 1, 1],
  [2, 2, 2],
  [2, 2, 1, 1],
  [4, 1, 1],
  [4, 2],
] as const;
export const sp4CycleColumns = ['1111', '211', '(22)', '22', '4(2)', '4(11)'] as const;

function classInventory() {
  const group = [identity],
    keys = new Set([identity.join(',')]);
  for (let i = 0; i < group.length; i++) {
    for (const generator of generators) {
      const next = multiply(group[i], generator),
        key = next.join(',');
      if (!keys.has(key)) {
        keys.add(key);
        group.push(next);
      }
    }
  }
  assert.equal(group.length, 720);
  const action = group.map(permutation);
  for (const images of action) {
    assert.deepEqual(
      [...images].sort((a, b) => a - b),
      [0, 1, 2, 3, 4, 5],
    );
  }
  assert.equal(new Set(action.map((images) => images.join(','))).size, 720);
  // The product of positive simple-root elements is the split regular class,
  // labeled by the identity component-group class (11) in the value tables.
  const splitCycle = cycleType(permutation(multiply(alpha, beta))).join(',');
  assert.equal(splitCycle, '4,2');
  const classes = new Map<string, { cycles: number[]; count: number }>();
  for (const g of group) {
    const n = g.map((x, i) => x ^ identity[i]);
    const fourth = multiply(multiply(n, n), multiply(n, n));
    if (fourth.some((x) => x !== 0)) {
      continue;
    }
    const size = imageSize(n);
    let name;
    if (size === 1) {
      name = '1111';
    } else if (size === 2) {
      name = '211';
    } else if (size === 4) {
      const epsilon = Array.from({ length: 16 }, (_, x) => polar(x, apply(n, x))).some(
        (x) => x === 1,
      );
      if (epsilon) {
        name = '22';
      } else {
        name = '(22)';
      }
    } else {
      assert.equal(size, 8);
      if (cycleType(permutation(g)).join(',') === splitCycle) {
        name = '4(11)';
      } else {
        name = '4(2)';
      }
    }
    const cycles = cycleType(permutation(g));
    const prior = classes.get(name) ?? { cycles, count: 0 };
    assert.deepEqual(prior.cycles, cycles);
    prior.count++;
    classes.set(name, prior);
  }
  assert.equal(
    [...classes.values()].reduce((n, c) => n + c.count, 0),
    256,
  );
  assert.deepEqual(
    sp4CycleColumns.map((name) => requiredFixture(classes.get(name)).cycles),
    sp4CycleTypes,
  );
  return classes;
}

// Young permutation characters count assignments of whole cycles to ordered
// blocks. Jacobi-Trudi then gives ordinary S6 characters independently of Green data.
function youngCharacter(cycles: readonly number[], blocks: readonly number[]) {
  function count(i: number, remaining: readonly number[]) {
    if (i === cycles.length) {
      return Number(remaining.every((n) => n === 0));
    }
    let result = 0;
    for (let j = 0; j < remaining.length; j++) {
      if (remaining[j] >= cycles[i]) {
        const next = [...remaining];
        next[j] -= cycles[i];
        result += count(i + 1, next);
      }
    }
    return result;
  }
  return count(0, blocks);
}
export function symmetricSixRows() {
  return [0, 1, 2, 3, 4, 5].map((row) =>
    sp4CycleTypes.map((cycles) => {
      const sign = (-1) ** (6 - cycles.length);
      const one = youngCharacter(cycles, [5, 1]);
      const two = youngCharacter(cycles, [4, 2]);
      if (row === 0) {
        return BigInt(one - 1);
      }
      if (row === 1) {
        return BigInt(two - one);
      }
      if (row === 2) {
        return BigInt(
          youngCharacter(cycles, [3, 2, 1]) -
            youngCharacter(cycles, [3, 3]) -
            youngCharacter(cycles, [4, 1, 1]) +
            one,
        );
      }
      if (row === 3) {
        return 1n;
      }
      if (row === 4) {
        return BigInt(sign * (youngCharacter(cycles, [3, 3]) - two));
      }
      return BigInt(sign);
    }),
  );
}

export function verifySp4Two(api: FixtureAPI) {
  const inventory = classInventory();
  const table = api.unipotentValues(api.rootdatum('sp', 4), 2);
  const columns = sp4CycleColumns.map((name) => table.columnNames.indexOf(name));
  assert(columns.every((i) => i >= 0));
  const actual = table.scalar.map((row) => columns.map((i) => row[i]));
  assert.deepEqual(actual.map(String).sort(), symmetricSixRows().map(String).sort());
  const cuspidal = requiredFixture(table.rowSymbols).findIndex((s) => s.defect === 3);
  assert.deepEqual(actual[cuspidal], [1n, -1n, -1n, 1n, -1n, 1n]);
  assert.deepEqual(
    columns.map((i) => table.cardClass[i]),
    sp4CycleColumns.map((name) => BigInt(requiredFixture(inventory.get(name)).count)),
  );
}
