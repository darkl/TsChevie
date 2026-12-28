import { expect, it } from 'vitest';
import { Coxeter, longestperm } from '../src/coxeter/Coxeter.js';
import { blockDiagonal, multiply } from '../src/algebra/Matrix.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { weylCosetCharacters } from '../src/hecke/weyl/index.js';
import { RootDatum } from '../src/rootdata/RootDatum.js';

it('uses descent of scalars, including a component cycle with nontrivial return action', async () => {
  const A = new Coxeter('A', 2),
    W = new Coxeter(blockDiagonal(A.cartan, A.cartan));
  const C = await weylCosetCharacters(spets(W.datum, [2, 3, 1, 0]));
  const local = await weylCosetCharacters(spets(A.datum, [1, 0]));
  expect(C.diagramOrder).toBe(4);
  for (let i = 0n; i < 3n; i++) {
    const row = [i, i] as const,
      E = C.extension(row),
      model = await E.model();
    expect(E.preferredLabels).toEqual([
      { components: [0, 1], family: '2A', label: local.ordinary.row(i).label },
    ]);
    expect(E.trace([0, 2, 1, 3])).toBe(local.extension(i).trace([0, 1, 1, 0]));
    for (const word of [[], [0], [0, 2], [0, 2, 1, 3]]) {
      expect(model.traceCoset(word).toString()).toBe(String(E.trace(word)));
    }
  }
  expect(C.rowImage([0, 1])).toBe(3n);
  expect(() => C.extension([0, 1])).toThrow(/invariant/);
});

it('covers rank zero, D2 component swapping, D3 opposition and extra central action', async () => {
  const unit = await weylCosetCharacters(spets(new Coxeter('A', 0).datum));
  expect(unit.diagramOrder).toBe(1);
  expect(unit.extension([]).trace([])).toBe(1n);
  expect((await unit.extension(0).model()).traceCoset([]).toString()).toBe('1');
  const D2 = await weylCosetCharacters(spets(new Coxeter('D', 2).datum, [1, 0]));
  for (const i of [0, 1]) {
    const E = D2.extension([i, i]);
    expect(E.trace([])).toBe(1n);
    expect((await E.model()).traceCoset([0]).toString()).toBe(String(E.trace([0])));
  }
  expect(() => D2.extension([0, 1])).toThrow(/invariant/);
  const W = new Coxeter('D', 3),
    F = spets(W.datum, [1, 0, 2]),
    D3 = await weylCosetCharacters(F);
  const reflection = D3.ordinary.rowIndex({ family: 'A', partition: [3, 1] });
  expect(D3.extension(reflection).trace([])).toBe(
    BigInt(F.F.reduce((sum, row, i) => sum + row[i], 0)),
  );
  const root = [
      [1, 0, 0],
      [0, 1, 0],
    ],
    coroot = [
      [2, -1, 0],
      [-1, 2, 0],
    ];
  const G = new RootDatum(root, coroot),
    center = spets(G, [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, -1],
    ]);
  const C = await weylCosetCharacters(center);
  expect(C.coset.order).toBe(2);
  expect(C.extension(1).trace([])).toBe(0n);
  const torus = await weylCosetCharacters(
    spets(new RootDatum([], [], { rank: 2 }), [
      [0, -1],
      [1, 0],
    ]),
  );
  expect(torus.coset.order).toBe(4);
  expect(torus.diagramOrder).toBe(1);
  expect(torus.extension([]).trace([])).toBe(1n);
});

it('preserves transported diagram generators and preferred native row alignment', async () => {
  const D = new Coxeter('D', 4),
    order = [2, 0, 3, 1];
  const W = new Coxeter(order.map((i) => order.map((j) => D.cartan[i][j])));
  const phi = order.map((i) => order.indexOf([1, 0, 2, 3][i]));
  const C = await weylCosetCharacters(spets(W.datum, phi)),
    base = await weylCosetCharacters(spets(D.datum, [1, 0, 2, 3]));
  for (const row of C.ordinary.rows()) {
    if (!C.isInvariant(row.index)) {
      continue;
    }
    // Determine the transported row by all ordinary class values. D4 frame
    // transport can apply triality, so literal parameter equality is insufficient.
    const candidates = [...base.ordinary.rows()].filter((r) =>
      [...C.ordinary.columns()].every(
        (c) =>
          C.ordinary.value(row.index, c.index) ===
          base.ordinary.value(r.index, base.ordinary.classOf(c.word.map((s) => order[s]))),
      ),
    );
    expect(candidates).toHaveLength(1);
    const E = C.extension(row.index),
      model = await E.model();
    for (const word of [[], [0], [0, 1, 2], [3, 2, 1]]) {
      expect(model.traceCoset(word).toString()).toBe(String(E.trace(word)));
      expect(E.trace(word)).toBe(
        base.extension(candidates[0].index).trace(word.map((s) => order[s])),
      );
    }
  }
});

it('uses the native a-value normalization on all 25 twisted E6 rows', async () => {
  const W = new Coxeter('E', 6),
    opposition = longestperm(W)
      .slice(0, 6)
      .map((r) => r - W.N);
  const F = spets(W.datum, opposition),
    C = await weylCosetCharacters(F),
    w0 = W.permtoword(longestperm(W));
  // Native a-list, pinned Chevie.jl tbl/weyl2e6.jl :a.
  const a = [0, 36, 7, 1, 25, 7, 3, 15, 3, 15, 2, 20, 6, 12, 3, 15, 7, 7, 7, 5, 11, 4, 13, 6, 10];
  for (const row of C.ordinary.rows()) {
    expect(C.isInvariant(row.index)).toBe(true);
    const E = C.extension(row.index);
    for (const word of [[], [0], [0, 2, 3, 4]]) {
      expect(E.trace(word)).toBe(
        (a[Number(row.index)] % 2 === 0 ? 1n : -1n) *
          C.ordinary.value(row.index, C.ordinary.classOf([...word, ...w0])),
      );
    }
  }
  const row = [...C.ordinary.rows()].find((r) => r.degree === 6n)!;
  const E = C.extension(row.index),
    model = await E.model();
  for (const word of [[], [0], [0, 2, 3, 4]]) {
    const M = multiply(W.wordtomat(word), F.F);
    expect(E.trace(word)).toBe(BigInt(M.reduce((sum, r, i) => sum + r[i], 0)));
    expect(model.traceCoset(word).toString()).toBe(String(E.trace(word)));
  }
});
