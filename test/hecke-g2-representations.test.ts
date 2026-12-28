import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  oraclePolynomial,
  signedHeckeParent as oracleParent,
} from './fixtures/HeckeSourceReference.ts';
import { checkGraphRelations } from './fixtures/HeckeGraphRelations.ts';

const { Coxeter, HeckeAlgebra, heckeRepresentation, MultivariateLaurentPolynomial: P } = api;
const f = readFixture(
  'hecke-g2-characters.json',
  new URL('./fixtures/oracles/hecke-g2-characters.json', import.meta.url),
);
const u = P.variable('u'),
  v = P.variable('v');

it('reproduces every pinned G2 class and every standard-basis trace from matrices', async () => {
  let classes = 0,
    entries = 0;
  for (const c of f.cases) {
    const H = oracleParent(api, c);
    const options: api.HeckeCharacterTableOptions = {};
    let choice = options;
    if (c.explicitRootProduct !== undefined) {
      choice = { rootProduct: oraclePolynomial(api, c.variables, c.explicitRootProduct) };
    }
    for (let row = 0; row < 6; row++) {
      const R = await heckeRepresentation(H, row, choice);
      expect(R.kind).toBe('explicit');
      expect(R.index).toBe(BigInt(row));
      expect(R.label).toBe(c.rowLabels[row]);
      expect(R.dimension).toBe(row < 4 ? 1 : 2);
      expect(R.character().matrixColumns).toBeUndefined();
      expect(R.character().constituents).toEqual([row]);
      expect(R.character().values.map((p) => p.toCanonical(c.variables))).toEqual(c.values[row]);
      expect(c.traceWords.map((w) => R.trace(w).toCanonical(c.variables))).toEqual(
        c.traceValues[row],
      );
      checkGraphRelations(R, [], undefined, [], ['0,1']);
      classes += c.classWords.length;
      entries += c.traceWords.length;
    }
  }
  expect(classes).toBe(504);
  expect(entries).toBe(1008);
});

it('keeps the source matrix orientation and both determinant-root choices', async () => {
  const H = new HeckeAlgebra(new Coxeter('G', 2), [
    [u.pow(2), -1],
    [v.pow(2), -1],
  ]);
  const zero = P.of(0),
    one = P.of(1);
  for (const hint of [u.mul(v), u.mul(v).neg()]) {
    for (const row of [4, 5]) {
      const R = await heckeRepresentation(H, row, { rootProduct: hint });
      let root = hint;
      if (row === 5) {
        root = root.neg();
      }
      expect(R.generator(0)).toEqual([
        [one.neg(), one.neg()],
        [zero, u.pow(2)],
      ]);
      expect(R.generator(1)).toEqual([
        [v.pow(2), zero],
        [root.sub(v.pow(2)).sub(u.pow(2)), one.neg()],
      ]);
      checkGraphRelations(R, [], undefined, [], ['0,1']);
    }
  }
});

it('uses no table values to compute traces, columns or standard-basis linear combinations', async () => {
  const H = new HeckeAlgebra(new Coxeter('G', 2), [
    [u.pow(2), -1],
    [v.pow(2), -1],
  ]);
  const R = await heckeRepresentation(H, 4);
  const lookup = vi.spyOn(api.HeckeCharacterTable.prototype, 'value').mockImplementation(() => {
    throw new Error('Table access during a matrix operation');
  });
  try {
    expect(R.trace([0, 1]).equals(u.mul(v).neg())).toBe(true);
    expect(R.trace([0, 1, 0, 1]).equals(u.pow(2).mul(v.pow(2)).neg())).toBe(true);
    const x = H.T([0, 1])
      .scale(u)
      .add(H.T([0]));
    expect(R.trace(x)).toEqual(
      R.trace([0, 1])
        .mul(u)
        .add(R.trace([0])),
    );
    expect(R.column(x, 1)).toEqual(
      R.matrix(x).flatMap((r, i) => (r[1].isZero ? [] : [{ row: i, coefficient: r[1] }])),
    );
  } finally {
    lookup.mockRestore();
  }
});

it('transports both roots and sparse columns through the reversed paired frame', async () => {
  const W = new Coxeter('G', 2);
  const V = new Coxeter([
    [2, -3],
    [-1, 2],
  ]);
  const H = new HeckeAlgebra(W, [
    [u.pow(2), -1],
    [v.pow(2), -1],
  ]);
  const K = new HeckeAlgebra(V, [H.parameters[1], H.parameters[0]]);
  for (let i = 0; i < 6; i++) {
    const A = await heckeRepresentation(H, i);
    const B = await heckeRepresentation(K, i);
    expect(B.label).toBe(A.label);
    for (const s of [0, 1]) {
      for (let j = 0; j < A.dimension; j++) {
        expect(B.column([1 - s], j)).toEqual(A.column([s], j));
      }
    }
    expect(B.character().values).toEqual(A.character().values);
  }
});

it('allows linear rows without a splitting root and guards only the quadratic rows', async () => {
  const H = new HeckeAlgebra(new Coxeter('G', 2), [
    [u, -1],
    [v, -1],
  ]);
  for (let i = 0; i < 4; i++) {
    const R = await heckeRepresentation(H, i);
    expect(R.dimension).toBe(1);
    expect(R.character().constituents).toEqual([i]);
  }
  await expect(heckeRepresentation(H, 4)).rejects.toThrow(/square root|squared parameters/);
  await expect(heckeRepresentation(H, 5, { rootProduct: u })).rejects.toThrow(/rootProduct/);
  await expect(heckeRepresentation(H, 6)).rejects.toThrow(RangeError);
});

it('supports independent G2 factors and their entire matrix-derived tensor characters', async () => {
  const W = new Coxeter('G', 2);
  const H = new HeckeAlgebra(new Coxeter(blockDiagonal(W.cartan, W.cartan)), [
    [u.pow(2), -1],
    [v.pow(2), -1],
    [u.pow(2), -1],
    [v.pow(2), -1],
  ]);
  const R = await heckeRepresentation(H, [4, 4], {
    factors: [{ rootProduct: u.mul(v) }, { rootProduct: u.mul(v).neg() }],
  });
  expect(R.dimension).toBe(4);
  expect(R.trace([0, 1, 2, 3])).toEqual(u.pow(2).mul(v.pow(2)).neg());
  expect(R.character().constituents).toEqual([28]);
  expect(R.character().matrixColumns).toBeUndefined();
});

it('matches the regular representation trace independently on every G2 standard basis element', async () => {
  const H = new HeckeAlgebra(new Coxeter('G', 2), [
    [u.pow(2), -1],
    [v.pow(2), -1],
  ]);
  const models = await Promise.all(Array.from({ length: 6 }, (_, i) => heckeRepresentation(H, i)));
  const words = api.allwords(H.group);
  const standard = words.map((w) => H.basis(w));
  for (const w of words) {
    const regular = standard.reduce(
      (sum, T) => sum.add(H.T(w).mul(T).coefficient(T.terms[0].word)),
      P.of(0),
    );
    const irreducibles = models.reduce((sum, R) => sum.add(R.trace(w).mul(R.dimension)), P.of(0));
    expect(irreducibles).toEqual(regular);
  }
});
