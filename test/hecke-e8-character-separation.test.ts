// Independent of the generic table and graph data. The ordinary E8
// reflection ring is built from exterior powers, induction and tensor closure.
import { expect, it } from 'vitest';
import { reflectionData } from '../src/unipotent/class-functions/irreducible/e8/Reflection.js';
import { e8Columns } from '../src/hecke/representation/Character.js';

type Row = readonly bigint[];

// A class sum of the 120 reflections has scalar 120 t/d on a character
// of degree d and reflection value t. Its second moment uses only 2A1
// and A2. Equal first and second moments force zero variance.
function scalar(row: Row): bigint {
  const n = 120n * row[65];
  const d = row[0];
  expect(n % d).toBe(0n);
  const a = n / d;
  expect(a * a * d).toBe(120n * (d + 63n * row[3] + 56n * row[7]));
  return a;
}

/** Enumerate multisets of constituents with fixed scalar and degree.
 * Try the highest degrees first and allow repeated constituents. */
function alternatives(row: Row, candidates: readonly Row[]): number {
  const terms: Row[] = [];
  let matches = 0;
  function visit(start: number, degree: bigint): void {
    if (degree === 0n) {
      if (e8Columns.every((j) => terms.reduce((a, x) => a + x[j], 0n) === row[j])) {
        matches++;
      }
      return;
    }
    for (let k = start; k < candidates.length; k++) {
      const x = candidates[k];
      if (x[0] <= degree) {
        terms.push(x);
        visit(k, degree - x[0]);
        terms.pop();
      }
    }
  }
  visit(0, row[0]);
  return matches;
}

it('separates every E8 row from every other nonnegative integral sum on the eight lifts', () => {
  const rows = reflectionData().characters;
  expect(e8Columns.slice(0, 4)).toEqual([0, 65, 3, 7]);
  expect(rows).toHaveLength(112);
  const scalars = rows.map(scalar);
  expect(new Set(scalars).size).toBe(37);
  for (const [i, row] of rows.entries()) {
    const others = rows
      .filter((x, j) => i !== j && scalars[j] === scalars[i] && x[0] <= row[0])
      .sort((x, y) => Number(y[0] - x[0]));
    expect(alternatives(row, others), 'other character with row ' + i + ' on these lifts').toBe(0);
  }
}, 20000);
