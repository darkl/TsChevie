import assert from 'node:assert/strict';
import { MultivariateLaurentPolynomial as P } from '../../src/algebra/MultivariateLaurentPolynomial.js';
import type {
  IndexedHeckeRepresentation,
  HeckeRepresentationColumn as Column,
} from '../../src/hecke/representation/Types.js';

interface Model extends IndexedHeckeRepresentation {
  phiColumn(source: number): Column;
}
function apply(action: (source: number) => Column, vector: Column): Column {
  const result = new Map<number, P>();
  for (const x of vector) {
    for (const y of action(x.row)) {
      result.set(y.row, y.coefficient.mul(x.coefficient).add(result.get(y.row) ?? 0));
    }
  }
  return [...result]
    .filter(([, c]) => !c.isZero)
    .sort(([i], [j]) => i - j)
    .map(([row, coefficient]) => ({ row, coefficient }));
}
function text(column: Column): readonly (readonly [number, string])[] {
  return column.map((x) => [x.row, x.coefficient.toString()]);
}
/** Independent sparse checks of generator, braid, finite-order and cross relations. */
export function checkHeckeCosetRelations(
  model: Model,
  diagram: readonly number[],
  order: number,
): void {
  const H = model.algebra,
    G = H.group;
  for (let j = 0; j < model.dimension; j++) {
    const unit = [{ row: j, coefficient: P.of(1) }],
      check = (a: Column, b: Column) => assert.deepEqual(text(a), text(b));
    let phi: Column = unit;
    for (let k = 0; k < order; k++) {
      phi = apply(model.phiColumn, phi);
    }
    check(phi, unit);
    for (const s of G.rank) {
      const [a, b] = H.parameters[s];
      const quadratic = H.T([s, s])
        .sub(H.generator(s).scale(a.add(b)))
        .add(a.mul(b));
      check(model.column(quadratic, j), []);
      check(
        apply((k) => model.column([s], k), model.phiColumn(j)),
        apply(model.phiColumn, model.column([diagram[s]], j)),
      );
      for (let t = 0; t < s; t++) {
        const p = G.cartan[s][t] * G.cartan[t][s],
          m = [2, 3, 4, 6][p];
        assert(m !== undefined);
        const left = Array.from({ length: m }, (_, k) => (k % 2 === 0 ? s : t)),
          right = Array.from({ length: m }, (_, k) => (k % 2 === 0 ? t : s));
        check(model.column(left, j), model.column(right, j));
      }
    }
  }
}
