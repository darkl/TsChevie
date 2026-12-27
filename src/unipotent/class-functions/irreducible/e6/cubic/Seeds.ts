import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import {
  equalMatrices,
  identity,
  integerInverse,
  multiply,
  rowTimes,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { enumerateWeylGroup } from '../../../../../coxeter/WeylEnumeration.js';
import { wordMatrix } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { E6LeviPlane } from '../LeviTransport.js';
import { e6Frame, type E6Weight } from '../Jordan.js';
import type { E6ParameterDomain } from '../Parameters.js';
import { tori } from '../Tori.js';
import { e6Weyl } from '../Weyl.js';

/** Coordinates of the two moving A₂'s and the six roots of the perpendicular plane. */
export interface CubicLevi extends E6LeviPlane {
  readonly moving: readonly number[];
  readonly fixed: readonly number[];
}

/** A commuting torus, in the point action dual to the projected series. */
export interface CubicSeed {
  readonly D: Matrix;
  readonly levi: CubicLevi;
  /** Identity, negative identity, node 2, adjoining 4, order three, order six. */
  readonly relative: number;
  readonly rows: readonly number[];
}

function levi(r: Matrix): CubicLevi {
  const { roots, N } = e6Weyl().group;
  const moving: number[] = [],
    fixed: number[] = [];
  for (let i = 0; i < N; i++) {
    const a = roots[i],
      b = rowTimes(a, r);
    if (a.every((x, j) => x === b[j])) {
      fixed.push(i, i + N);
      continue;
    }
    const c = rowTimes(b, r);
    if (a.every((x, j) => x + b[j] + c[j] === 0)) {
      moving.push(i);
    }
  }
  if (fixed.length !== 6 || moving.length !== 6) {
    throw new Error('Expected a translating E6 component with moving type 2A2');
  }
  return {
    fixed,
    moving,
    plane: fixed.map((i) => roots[i]),
    accepts(p: readonly number[], positive: ReadonlySet<number>): boolean {
      return moving.every((i) => positive.has(p[i]));
    },
  };
}

function relativeType(D: Matrix, L: CubicLevi) {
  const { roots } = e6Weyl().group;
  // An ambient root reflection reverses a root in the fixed plane.
  // Its negative fixes a root instead. The remaining rotations act freely.
  let same = 0,
    opposite = 0;
  for (const i of L.fixed) {
    const a = roots[i],
      b = rowTimes(a, D);
    if (a.every((x, j) => x === b[j])) {
      same++;
    }
    if (a.every((x, j) => x === -b[j])) {
      opposite++;
    }
  }
  if (same === 6) {
    return 0;
  }
  if (opposite === 6) {
    return 1;
  }
  if (opposite === 2) {
    return 2;
  }
  if (same === 2) {
    return 3;
  }
  const a = roots[L.fixed[0]];
  if (rowTimes(a, multiply(multiply(D, D), D)).every((x, j) => x === a[j])) {
    return 4;
  }
  return 5;
}

const cache = new WeakMap<E6ParameterDomain, readonly CubicSeed[]>();
// Average over all commuting returns rather than choosing conjugacy
// representatives. Each B_r-orbit then carries weight 1/|C_{B_r}(h)|.
function matching(row: E6Weight) {
  const d = row.domain;
  const known = cache.get(d);
  if (known !== undefined) {
    return known;
  }
  const r = d.component;
  if (r === undefined) {
    throw new Error('Cubic E6 series needs the translating component');
  }
  const L = levi(r);
  const { W } = d.centralizer;
  let local: Matrix[] = [identity(6)];
  if (W.semisimpleRank > 0) {
    local = enumerateWeylGroup(W).elements.map((g) => wordMatrix(W, g.word));
  }
  const conjugators = local.map((A) => ({ A, B: integerInverse(A) }));
  const seen = new Set<string>();
  const result: CubicSeed[] = [];
  for (const t of tori(row)) {
    for (const { A, B } of conjugators) {
      const D = multiply(multiply(A, t.action), B);
      if (!equalMatrices(multiply(D, r), multiply(r, D))) {
        continue;
      }
      const key = D.join(';');
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      result.push({ D, rows: t.rows, levi: L, relative: relativeType(D, L) });
    }
  }
  const expected = new Map([
    ['T', 1],
    ['A1', 2],
    ['A1+A1+A1', 2],
    ['A1+A1+A1+A1', 4],
    ['A2+A2+A2', 6],
    ['D4', 12],
  ]);
  if (result.length !== expected.get(d.type)) {
    throw new Error('Incomplete cubic E6 torus matching for ' + d.type);
  }
  cache.set(d, result);
  return result;
}

/** Pair I, pair II, with signs in the order of the two ordinary slots. */
export function residual(row: E6Weight): number {
  if (row.domain.type !== 'D4') {
    return 0;
  }
  let pairs = [
    [5, 9],
    [4, 13],
  ];
  if (row.domain.armOrder === 3) {
    pairs = [
      [2, 6],
      [3, 7],
    ];
  }
  const i = row.indices[0];
  for (const [j, [a, b]] of pairs.entries()) {
    if (i === a) {
      return j + 1;
    }
    if (i === b) {
      return -j - 1;
    }
  }
  return 0;
}

/** Integral lift of the principal multiplicity followed by the folded Weyl average. */
export function seeds(row: E6Weight): readonly { seed: CubicSeed; weight: Rational }[] {
  const all = matching(row);
  const frame = e6Frame(row);
  const sign = Number(characteristicPolynomial(row.domain.centralizer.F).coefficient(0));
  const pair = Math.abs(residual(row));
  return all.flatMap((seed) => {
    const trace = frame.reduce((x, f, i) => x * f.model.traces[seed.rows[i]][row.indices[i]], 1);
    let c = trace % 3;
    if (c > 1) {
      c -= 3;
    }
    if (c < -1) {
      c += 3;
    }
    if (row.domain.type === 'A2+A2+A2' && row.indices[0] === 1 && seed.relative < 2) {
      c *= -2;
    } else if (pair === 1 && seed.relative === 0) {
      c = 2;
    } else if (pair === 2 && seed.relative === 1) {
      c = -2;
    }
    if (c === 0) {
      return [];
    }
    return [{ seed, weight: new Rational(c * sign, all.length) }];
  });
}
