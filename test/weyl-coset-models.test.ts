import { expect, it } from 'vitest';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import { weylCosetCharacters, type PreferredWeylModel } from '../src/hecke/weyl/index.js';
import type { HeckeRepresentationColumn as Column } from '../src/hecke/representation/Types.js';

function apply(action: (source: number) => Column, vector: Column): Column {
  const result = new Map<number, P>();
  for (const x of vector) {
    for (const y of action(x.row)) {
      result.set(y.row, (result.get(y.row) ?? P.of(0)).add(x.coefficient.mul(y.coefficient)));
    }
  }
  return [...result]
    .filter(([, c]) => !c.isZero)
    .sort(([i], [j]) => i - j)
    .map(([row, coefficient]) => ({ row, coefficient }));
}
function text(column: Column): readonly [number, string][] {
  return column.map((x) => [x.row, x.coefficient.toString()]);
}
function intertwining(model: PreferredWeylModel, diagram: readonly number[], order: number): void {
  for (let j = 0; j < model.dimension; j++) {
    const unit = [{ row: j, coefficient: P.of(1) }];
    let phi: Column = unit;
    for (let i = 0; i < order; i++) {
      phi = apply(model.phiColumn, phi);
    }
    expect(text(phi)).toEqual(text(unit));
    for (const s of diagram.keys()) {
      const left = apply((k) => model.column([s], k), model.phiColumn(j));
      const right = apply(model.phiColumn, model.column([diagram[s]], j));
      expect(text(left)).toEqual(text(right));
      expect(text(model.column([s, s], j))).toEqual(text(unit));
      for (let t = 0; t < s; t++) {
        const product = model.algebra.group.cartan[s][t] * model.algebra.group.cartan[t][s];
        const m = product === 0 ? 2 : 3; // Only the simply-laced ordinary models below.
        const a = Array.from({ length: m }, (_, i) => (i % 2 === 0 ? s : t)),
          b = Array.from({ length: m }, (_, i) => (i % 2 === 0 ? t : s));
        expect(text(model.column(a, j))).toEqual(text(model.column(b, j)));
      }
    }
  }
}

it.each([
  ['A', 3, [2, 1, 0]],
  ['D', 4, [1, 0, 2, 3]],
  ['D', 4, [3, 1, 2, 0]],
  ['D', 4, [1, 3, 2, 0]],
] as const)(
  'certifies actual %s%d generator and Phi matrices in every stable row',
  async (type, n, diagram) => {
    const C = await weylCosetCharacters(spets(new Coxeter(type, n).datum, diagram));
    for (const row of C.ordinary.rows()) {
      if (!C.isInvariant(row.index)) {
        continue;
      }
      const E = C.extension(row.index),
        model = await E.model();
      intertwining(model, C.diagram, C.diagramOrder);
      for (const word of [[], [0], [1, 2], [0, 2, 1, 3]]) {
        const w = word.filter((s) => s < n);
        expect(model.traceCoset(w).toString()).toBe(String(E.trace(w)));
        expect(model.trace(w).toString()).toBe(
          String(C.ordinary.value(row.index, C.ordinary.classOf(w))),
        );
      }
      expect(model.character().constituents).toEqual([Number(row.index)]);
      expect(() => model.phiColumn(-1)).toThrow(/Source/);
      expect(() => model.cosetColumn([n], 0)).toThrow(/generator/);
    }
  },
);

it('certifies component-cycle intertwiners for return opposition and triality', async () => {
  for (const [type, n, diagram, row] of [
    ['A', 2, [2, 3, 1, 0], [1, 1]],
    ['D', 4, [4, 5, 6, 7, 1, 3, 2, 0], [10, 10]],
  ] as const) {
    const W = new Coxeter(type, n),
      C = await weylCosetCharacters(
        spets(new Coxeter(blockDiagonal(W.cartan, W.cartan)).datum, diagram),
      );
    const E = C.extension(row),
      model = await E.model();
    intertwining(model, C.diagram, C.diagramOrder);
    for (const word of [[], [0], [0, n], [0, 1, n, n + 1]]) {
      expect(model.traceCoset(word).toString()).toBe(String(E.trace(word)));
    }
  }
});
