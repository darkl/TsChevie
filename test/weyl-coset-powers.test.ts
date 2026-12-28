import { expect, it } from 'vitest';
import { Coxeter, longestperm } from '../src/coxeter/Coxeter.js';
import {
  blockDiagonal,
  equalMatrices,
  identity,
  multiply,
  matrixPower,
  type Matrix,
} from '../src/algebra/Matrix.js';
import { RootDatum } from '../src/rootdata/RootDatum.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { weylCosetTable, type WeylCosetTable } from '../src/hecke/weyl/index.js';
import { cosetConjugacyClasses } from './fixtures/CosetConjugacy.js';

function matrixOrder(matrix: Matrix, bound: number): bigint {
  let power = identity(matrix.length);
  for (let k = 1; k <= bound; k++) {
    power = multiply(power, matrix);
    if (equalMatrices(power, identity(matrix.length))) {
      return BigInt(k);
    }
  }
  throw Error('Independent finite matrix order exceeded its bound');
}

it.each([
  ['A', 2, [1, 0]],
  ['A', 3, [2, 1, 0]],
  ['D', 4, [1, 0, 2, 3]],
  ['D', 4, [3, 1, 2, 0]],
  ['D', 4, [1, 3, 2, 0]],
  ['D', 4, [3, 0, 2, 1]],
] as const)(
  'recognizes every actual %s%i coset element and its powers independently',
  async (type, n, diagram) => {
    const W = new Coxeter(type, n),
      F = spets(W.datum, diagram),
      T = await weylCosetTable(F);
    const oracle = cosetConjugacyClasses(T),
      inversePhi = F.phi.map((_, i) => F.phi.indexOf(i));
    for (const [key, index] of oracle) {
      const ordinary = key
        .split(',')
        .map(Number)
        .map((r) => inversePhi[r]);
      expect(T.classOf(W.permtoword(ordinary))).toBe(index);
    }
    const rootPositions = new Map(F.W.roots.map((r, i) => [r.join(','), i]));
    const targets = new Map<WeylCosetTable, ReadonlyMap<string, bigint>>();
    for (const k of [-3n, -1n, 0n, 2n, 3n, 4n, 5n, 7n, 10n ** 30n + 1n]) {
      const map = await T.powerMap(k);
      expect(map.exponent).toBe(k);
      expect(
        equalMatrices(map.target.characters.coset.F, matrixPower(F.F, Number(map.cosetExponent))),
      ).toBe(true);
      let expected = targets.get(map.target);
      if (expected === undefined) {
        expected = cosetConjugacyClasses(map.target);
        targets.set(map.target, expected);
      }
      for (const c of T.columns()) {
        const actual = multiply(W.wordtomat(c.word), F.F),
          order = matrixOrder(actual, Number(T.groupOrder) * F.order);
        expect(c.order).toBe(order);
        const exponent = Number(((k % order) + order) % order),
          powered = matrixPower(actual, exponent);
        const permutation = multiply(F.W.roots, powered).map(
          (r) => rootPositions.get(r.join(','))!,
        );
        expect(map.image(c.index)).toBe(expected.get(permutation.join(',')));
        const power = await T.power(c.index, k);
        expect(power.table).toBe(map.target);
        expect(power.index).toBe(map.image(c.index));
      }
      expect([...map.entries()].map((p) => p.target)).toEqual(
        [...T.columns()].map((c) => map.image(c.index)),
      );
    }
  },
);

it('keeps full central action distinct from the Weyl diagram quotient', async () => {
  const roots = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
    ],
    coroots = [
      [2, -1, 0, 0],
      [-1, 2, 0, 0],
    ];
  const W = new RootDatum(roots, coroots);
  const F = spets(W, [
    [0, 1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 0, -1],
    [0, 0, 1, -1],
  ]);
  const T = await weylCosetTable(F);
  expect(F.order).toBe(6);
  expect(T.characters.diagramOrder).toBe(2);
  for (const c of T.columns()) {
    expect(c.order % 6n).toBe(0n);
  }
  const cube = await T.powerTarget(3);
  expect(cube.characters.coset.order).toBe(2);
  const square = await T.powerTarget(2);
  expect(square.characters.diagramOrder).toBe(1);
  expect(square.characters.coset.order).toBe(3);
  expect(square.size).toBe(3n);
  expect(await T.powerTarget(7)).toBe(T);
  const unit = await weylCosetTable(
    spets(new RootDatum([], [], { rank: 2 }), [
      [0, -1],
      [1, 0],
    ]),
  );
  expect(unit.column([]).order).toBe(4n);
  expect((await unit.power([], 2)).table.column(0).order).toBe(2n);
  expect((await unit.power([], 0)).table.column(0).order).toBe(1n);
});

it('retains both split D labels under a component-cycle power with fork transport', async () => {
  const D = new Coxeter('D', 4),
    W = new Coxeter(blockDiagonal(D.cartan, D.cartan));
  const T = await weylCosetTable(spets(W.datum, [5, 4, 6, 7, 1, 0, 2, 3]));
  expect(T.factorSizes).toEqual([13n]);
  const square = await T.powerMap(2);
  expect(square.target.factorSizes).toEqual([13n, 13n]);
  for (const e of [0, 1] as const) {
    const p = {
      family: 'split' as const,
      parameter: { family: 'D' as const, bipartition: [[4], []] as const, degeneracy: e },
    };
    const j = T.classIndex(p),
      power = square.target.column(square.image(j)).parameter;
    expect(power).toMatchObject({
      family: 'product',
      factors: [
        { family: 'split', parameter: { degeneracy: e } },
        { family: 'split', parameter: { degeneracy: 1 - e } },
      ],
    });
    const row = T.rowIndex({
      family: 'split',
      parameter: { family: 'D', bipartition: [[2], [2]], degeneracy: e },
    });
    const stable = T.characters.ordinary.row(T.row(row).ordinaryIndex).parameter;
    expect(stable).toMatchObject({
      family: 'product',
      factors: [{ degeneracy: e }, { degeneracy: 1 - e }],
    });
  }
});

it('contracts component cycles with nontrivial return action and keeps rank-zero targets exact', async () => {
  const A = new Coxeter('A', 2),
    W = new Coxeter(blockDiagonal(A.cartan, A.cartan));
  const T = await weylCosetTable(spets(W.datum, [2, 3, 1, 0]));
  const orbit = cosetConjugacyClasses(T);
  expect(orbit.size).toBe(36);
  const squared = await T.powerTarget(2);
  expect(squared.factorSizes).toEqual([3n, 3n]);
  const fourth = await T.powerTarget(4);
  expect(fourth.characters.diagramOrder).toBe(1);
  const unit = await weylCosetTable(spets(new Coxeter('A', 0).datum));
  expect(unit.classOf([])).toBe(0n);
  expect(unit.rowIndex(unit.row(0).parameter)).toBe(0n);
  expect(unit.classIndex(unit.column(0).parameter)).toBe(0n);
  expect((await unit.power([], 10n ** 50n)).index).toBe(0n);
});

it('matches the independent native ordinary prime maps under opposition translation', async () => {
  for (const [family, n] of [
    ['A', 4],
    ['E', 6],
  ] as const) {
    const W = new Coxeter(family, n),
      w0 = longestperm(W),
      F = spets(
        W.datum,
        w0.slice(0, n).map((r) => r - W.N),
      );
    const T = await weylCosetTable(F);
    for (const k of [-5, 0, 2, 3, 7]) {
      const map = await T.powerMap(k);
      for (const c of T.columns()) {
        expect(map.image(c.index)).toBe(T.characters.ordinary.power(c.index, k));
      }
    }
  }
});
