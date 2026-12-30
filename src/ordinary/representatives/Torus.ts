import type { Rational } from '../../algebra/Rational.js';
import { centralTorusExpression } from '../../unipotent/class-functions/symbolic/CentralExpression.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { OrdinaryFamilyPoint } from '../index.js';
import type { OrdinaryMatrixRepresentative, OrdinaryPrimaryBlock } from './Types.js';
import { direct, identity, matrices, type Matrix } from './Matrix.js';
import { fields } from './Field.js';
import { multiplication } from './TypeA.js';

/** The finite action is on point columns. Keep one orbit for each
 * coordinate weight, skipping weights already reached up to inversion. */
function weightOrbits(F: Matrix) {
  const seen = new Set<string>(),
    orbits: { slot: number; degree: number }[] = [];
  for (let slot = 0; slot < F.length; slot++) {
    let w = F.map((_, i) => BigInt(Number(i === slot)));
    const first = w.join();
    if (seen.has(first)) {
      continue;
    }
    let degree = 0;
    do {
      seen.add(w.join());
      seen.add(w.map((x) => -x).join());
      w = w.map((_, j) => w.reduce((v, x, i) => v + x * BigInt(F[i][j]), 0n));
      degree++;
    } while (w.join() !== first);
    orbits.push({ slot, degree });
  }
  return orbits;
}

/** Multiplication on a fixed power basis per orbit gives a faithful
 * representation because the weights include every coordinate up to inversion. */
export function torusRepresentative(
  F: Matrix,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const digits = point.point.classCoordinates!.map(BigInt);
  const t = centralTorusExpression(F).point(q, digits);
  const { matrix, field, primary, turns, orbits } = torusAction(F, q, t);
  return {
    kind: 'matrix',
    field,
    point,
    matrix,
    semisimple: matrix,
    unipotent: identity(matrix.length),
    determinant: matrices(fields(q, false).base).solve(matrix).determinant,
    primary,
    torus: { turns, orbits },
  };
}

/** Realize a torus alone or as the central factor of a direct product. */
export function torusAction(F: Matrix, q: number, t: readonly Rational[]) {
  const orbits = weightOrbits(F);
  const tower = fields(q, false);
  const primary: OrdinaryPrimaryBlock[] = [];
  const matrix = direct(
    orbits.map(({ slot, degree }) => {
      const x = t[slot];
      const E = tower.over(degree);
      let period = 1,
        y = moduloOne(x.mul(q));
      while (!y.equals(x) && period < degree) {
        period++;
        y = moduloOne(y.mul(q));
      }
      if (!y.equals(x) || degree % period !== 0) {
        throw new Error('The point violates the torus return');
      }
      primary.push({
        turn: String(x),
        degree: period,
        partition: Array<number>(degree / period).fill(1),
      });
      return multiplication(E, q, degree, E.at(x));
    }),
  );
  return { field: tower.base.data, matrix, primary, turns: t.map(String), orbits };
}
