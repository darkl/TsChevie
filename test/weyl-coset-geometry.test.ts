import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { identity, multiply, type Matrix } from '../src/algebra/Matrix.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import {
  comparePartitions,
  symbolFromBipartition,
  type Bipartition,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { weylCosetCharacters } from '../src/hecke/weyl/index.js';

/** Exterior traces via Newton identities in the independent reflection matrices. */
function exteriorTraces(matrix: Matrix): readonly bigint[] {
  const n = matrix.length,
    traces: bigint[] = [0n],
    values: bigint[] = [1n];
  let power = identity(n);
  for (let i = 1; i <= n; i++) {
    power = multiply(power, matrix);
    traces.push(power.reduce((sum, row, j) => sum + BigInt(row[j]), 0n));
    let sum = 0n;
    for (let j = 1; j <= i; j++) {
      sum += (j % 2 === 1 ? 1n : -1n) * values[i - j] * traces[j];
    }
    expect(sum % BigInt(i)).toBe(0n);
    values.push(sum / BigInt(i));
  }
  return values;
}

it.each([4, 5])(
  'compares all exterior-power coset traces with independent D%i reflection matrices',
  async (n) => {
    const W = new Coxeter('D', n),
      F = spets(W.datum, [1, 0, ...W.rank.slice(2)]);
    const C = await weylCosetCharacters(F);
    for (let k = 0; k <= n; k++) {
      const pair: Bipartition = [n === k ? [] : [n - k], Array<number>(k).fill(1)];
      let native = pair;
      if (comparePartitions(...pair) > 0) {
        native = [pair[1], pair[0]];
      }
      const row = C.ordinary.rowIndex({ family: 'D', bipartition: native }),
        E = C.extension(row),
        model = await E.model();
      const beta = symbolFromBipartition(pair, 0),
        sign = comparePartitions(...beta) > 0 ? 1n : -1n;
      for (const word of [[], [0], [1, 2], [0, 2, 3], [0, 1, 2, 3, 2, 1]]) {
        const values = exteriorTraces(multiply(W.wordtomat(word), F.F));
        expect(E.trace(word)).toBe(sign * values[k]);
        expect(model.traceCoset(word).toString()).toBe(String(sign * values[k]));
      }
    }
  },
);

it('uses each of the three D4 involutions with the actual transported reflection action', async () => {
  const W = new Coxeter('D', 4);
  for (const diagram of [
    [1, 0, 2, 3],
    [3, 1, 2, 0],
    [0, 3, 2, 1],
  ]) {
    const F = spets(W.datum, diagram),
      C = await weylCosetCharacters(F);
    const reflection = [...C.ordinary.rows()].find((row) =>
      [...C.ordinary.columns()].every(
        (c) =>
          C.ordinary.value(row.index, c.index) ===
          BigInt(W.wordtomat(c.word).reduce((sum, r, i) => sum + r[i], 0)),
      ),
    )!;
    // Preference on another fork is transported from the standard fork. The
    // four-dimensional row fixed by that involution need not be the reflection row.
    expect(C.isInvariant(reflection.index)).toBe(true);
    const E = C.extension(reflection.index),
      model = await E.model();
    const phiTrace = BigInt(F.F.reduce((sum, r, i) => sum + r[i], 0));
    const sign = E.trace([]) / phiTrace;
    expect(sign === 1n || sign === -1n).toBe(true);
    for (const word of [[], [0], [0, 2], [1, 3, 2]]) {
      const M = multiply(W.wordtomat(word), F.F);
      expect(E.trace(word)).toBe(sign * BigInt(M.reduce((sum, r, i) => sum + r[i], 0)));
      expect(model.traceCoset(word).toString()).toBe(String(E.trace(word)));
    }
  }
});
