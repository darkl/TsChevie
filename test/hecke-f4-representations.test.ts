import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { signedHeckeParent as oracleParent } from './fixtures/HeckeSourceReference.ts';
import { checkGraphRelations } from './fixtures/HeckeGraphRelations.ts';

const { Coxeter, HeckeAlgebra, heckeRepresentation, MultivariateLaurentPolynomial: P } = api;
const f = readFixture(
  'hecke-f4-characters.json',
  new URL('./fixtures/oracles/hecke-f4-characters.json', import.meta.url),
);
const shearedRows = [15, 20, 21, 22, 23] as const;

function reference(name: string) {
  const c = f.cases.find((c) => c.name === name);
  if (c === undefined) {
    throw new Error('Missing ' + name);
  }
  return c;
}
it('matches all 25 native unequal F4 rows from actual sparse matrix traces', async () => {
  const c = reference('F4-unequal');
  const H = oracleParent(api, { ...c, cartan: f.cartan });
  let entries = 0;
  for (let row = 0; row < 25; row++) {
    const R = await heckeRepresentation(H, row);
    expect(R.kind).toBe('explicit');
    expect(R.label).toBe(f.rowLabels[row]);
    expect(R.parameter).toEqual({
      family: 'F4',
      kind: 'character',
      degree: f.rowParameters[row][0],
      bInvariant: f.rowParameters[row][1],
      ...(f.rowParameters[row].length === 3 ? { index: f.rowParameters[row][2] } : {}),
    });
    expect(R.dimension).toBe(f.rowParameters[row][0]);
    const ch = R.character();
    expect(ch.matrixColumns).toBeUndefined();
    expect(ch.constituents).toEqual([row]);
    expect(ch.values.map((p) => p.toCanonical(c.variables))).toEqual(c.values[row]);
    checkGraphRelations(R, ['0,1', '2,3'], undefined, ['1,2']);
    entries += ch.values.length;
  }
  expect(entries).toBe(625);
}, 60000);

it('preserves four independent roots on representative Geck models and their twists', async () => {
  const c = reference('F4-four-roots');
  const H = oracleParent(api, { ...c, cartan: f.cartan });
  for (const row of [0, 4, 6, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 24]) {
    const R = await heckeRepresentation(H, row);
    const indices = [0, 1, 2, 3, 4, 5, 6, 7, 16, 24];
    for (const j of indices) {
      expect(R.trace(f.classWords[j]).toCanonical(c.variables)).toEqual(c.values[row][j]);
    }
    checkGraphRelations(R, ['0,1', '2,3'], [0, R.dimension - 1], ['1,2']);
  }
}, 60000);

it('realizes the five sheared models over the integral polynomial ring in four roots', async () => {
  const c = reference('F4-four-roots');
  const H = oracleParent(api, { ...c, cartan: f.cartan });
  for (const row of shearedRows) {
    const R = await heckeRepresentation(H, row);
    expect(R.kind).toBe('explicit');
    expect(R.label).toBe(f.rowLabels[row]);
    for (const M of R.generators) {
      for (const p of M.flat()) {
        for (const { coefficient, powers } of p.terms) {
          expect(coefficient.denominator).toBe(1n);
          expect(powers.every(([, e]) => e >= 0)).toBe(true);
        }
      }
    }
    checkGraphRelations(R, ['0,1', '2,3'], undefined, ['1,2']);
    const ch = R.character();
    expect(ch.matrixColumns).toBeUndefined();
    expect(ch.values.map((p) => p.toCanonical(c.variables))).toEqual(c.values[row]);
  }
}, 30000);

it('transports the long and short frames and permits equal-ratio formulas without a square root', async () => {
  const c = reference('F4-unequal');
  const H = oracleParent(api, { ...c, cartan: f.cartan });
  const permutation = [3, 1, 0, 2];
  const W = new Coxeter(permutation.map((i) => permutation.map((j) => H.group.cartan[i][j])));
  const K = new HeckeAlgebra(
    W,
    permutation.map((i) => H.parameters[i]),
  );
  for (const i of [4, 6, 9, 13, 19, ...shearedRows, 24]) {
    const A = await heckeRepresentation(H, i),
      B = await heckeRepresentation(K, i);
    for (let s = 0; s < 4; s++) {
      for (const j of [0, A.dimension - 1]) {
        expect(B.column([permutation.indexOf(s)], j)).toEqual(A.column([s], j));
      }
    }
  }
  const q = P.variable('q'),
    W0 = new Coxeter('F', 4);
  const equal = new HeckeAlgebra(W0, q);
  const R = await heckeRepresentation(equal, 24);
  expect(R.kind).toBe('explicit');
  expect(R.character().values).toEqual(api.heckeCharacterTable(equal).values[24]);
}, 30000);

it('specializes every row at zero, repeated and nonunit roots', async () => {
  for (const name of [
    'F4-zero-long-first',
    'F4-zero-long-second',
    'F4-zero-short-first',
    'F4-zero-short-second',
    'F4-polynomial',
    'F4-repeated',
    'F4-nilpotent',
  ]) {
    const c = reference(name);
    const H = oracleParent(api, { ...c, cartan: f.cartan });
    for (let row = 0; row < 25; row++) {
      const R = await heckeRepresentation(H, row);
      const ch = R.character();
      expect(ch.values.map((p) => p.toCanonical(c.variables))).toEqual(c.values[row]);
      if (shearedRows.some((i) => i === row)) {
        checkGraphRelations(R, ['0,1', '2,3'], undefined, ['1,2']);
      } else if (row === 9 || row === 24) {
        checkGraphRelations(R, ['0,1', '2,3'], [0, R.dimension - 1], ['1,2']);
      }
    }
  }
}, 60000);

it('fixes the raw source-column orientation of the four-dimensional row with four roots', async () => {
  const c = reference('F4-four-roots'),
    H = oracleParent(api, { ...c, cartan: f.cartan });
  const [a, b] = H.parameters[0],
    [c0, d] = H.parameters[2],
    z = P.of(0);
  const R = await heckeRepresentation(H, 8);
  expect(R.generator(0)).toEqual([
    [b, z, z, z],
    [b, a, z, z],
    [z, z, b, z],
    [z, z, b, a],
  ]);
  expect(R.generator(2)).toEqual([
    [c0.add(d), z, d.neg(), z],
    [z, c0.add(d), z, d.neg()],
    [c0, z, z, z],
    [z, c0, z, z],
  ]);
});

it('matches the scaled Weyl table and its ordinary row orthogonality', async () => {
  const W = new Coxeter('F', 4);
  const H = new HeckeAlgebra(W, [
    [2, -2],
    [2, -2],
    [3, -3],
    [3, -3],
  ]);
  expect(W.orderBigInt).toBe(1152n);
  const selected = await Promise.all(
    Array.from({ length: 25 }, (_, i) => heckeRepresentation(H, i)),
  );
  const values = selected.map((R) =>
    f.classWords.map((w) => {
      const scale = w.reduce((n, s) => n * BigInt(s < 2 ? 2 : 3), 1n);
      return R.trace(w).mul(new api.Rational(1n, scale)).evaluate({}).toBigInt();
    }),
  );
  expect(values).toEqual(f.groupValues.map((row) => row.map(BigInt)));
  const sizes = f.classSizes.map(BigInt);
  for (let i = 0; i < 25; i++) {
    for (let j = 0; j < 25; j++) {
      const scalar = values[i].reduce((n, c, k) => n + c * values[j][k] * sizes[k], 0n);
      expect(scalar).toBe(i === j ? 1152n : 0n);
    }
  }
});
