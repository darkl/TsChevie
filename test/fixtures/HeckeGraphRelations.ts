import {
  MultivariateLaurentPolynomial as P,
  type IndexedHeckeRepresentation,
  type HeckeRepresentationColumn,
} from '../../src/index.js';

/** Independently multiply the public sparse generator columns in the general
 * Laurent ring at the parent roots. Supply single and double bonds in the ambient frame. */
export function checkGraphRelations(
  R: IndexedHeckeRepresentation,
  bonds: readonly string[],
  basis: readonly number[] = Array.from({ length: R.dimension }, (_, i) => i),
  doubleBonds: readonly string[] = [],
  tripleBonds: readonly string[] = [],
): void {
  const W = R.algebra.group;
  const matrices = W.rank.map(() => new Map<number, HeckeRepresentationColumn>());
  function image(s: number, j: number): HeckeRepresentationColumn {
    let column = matrices[s].get(j);
    if (column === undefined) {
      column = R.column([s], j);
      matrices[s].set(j, column);
    }
    return column;
  }
  type Vector = Map<number, P>;
  function apply(s: number, x: Vector): Vector {
    const y: Vector = new Map();
    for (const [j, c] of x) {
      for (const { row, coefficient } of image(s, j)) {
        const value = coefficient.mul(c).add(y.get(row) ?? 0);
        if (value.isZero) {
          y.delete(row);
        } else {
          y.set(row, value);
        }
      }
    }
    return y;
  }
  function same(x: Vector, y: Vector): boolean {
    return x.size === y.size && [...x].every(([row, c]) => y.get(row)?.equals(c));
  }
  for (const j of basis) {
    const e: Vector = new Map([[j, P.of(1)]]);
    const vectors = W.rank.map((s) => apply(s, e));
    for (const t of W.rank) {
      // T_t² e_j = (a+b) T_t e_j − ab e_j, also at singular roots.
      const [a, b] = R.algebra.parameters[t];
      const square: Vector = new Map();
      for (const [i, c] of vectors[t]) {
        square.set(i, c.mul(a.add(b)));
      }
      square.set(j, (square.get(j) ?? P.of(0)).sub(a.mul(b)));
      for (const [i, c] of square) {
        if (c.isZero) {
          square.delete(i);
        }
      }
      if (!same(apply(t, vectors[t]), square)) {
        throw new Error('Quadratic relation for ' + t + ' at column ' + j);
      }
      for (let s = 0; s < t; s++) {
        const st = apply(s, vectors[t]),
          ts = apply(t, vectors[s]);
        let equal: boolean;
        if (tripleBonds.includes(s + ',' + t)) {
          equal = same(
            apply(s, apply(t, apply(s, apply(t, st)))),
            apply(t, apply(s, apply(t, apply(s, ts)))),
          );
        } else if (doubleBonds.includes(s + ',' + t)) {
          equal = same(apply(s, apply(t, st)), apply(t, apply(s, ts)));
        } else if (bonds.includes(s + ',' + t)) {
          equal = same(apply(s, ts), apply(t, st));
        } else {
          equal = same(st, ts);
        }
        if (!equal) {
          throw new Error('Braid relation for ' + s + ',' + t + ' at column ' + j);
        }
      }
    }
  }
}
