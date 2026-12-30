import type { Field } from '../Field.js';
import { standardForm, transport } from '../Forms.js';
import { direct, equal, identity, matrices, type Matrix } from '../Matrix.js';
import { fixed } from '../Reciprocal.js';
import type { OrdinaryMark } from '../../index.js';

type Block = Extract<OrdinaryMark, { kind: 'block' }>;

/** Choose a rational invariant isotropic flag. A column of the last
 * nonzero power of U-I spans a fixed isotropic line. Complete its
 * hyperbolic plane and repeat on the perpendicular quotient. */
export function flag(b: Field, u: Matrix, h: Matrix, sp: boolean, target?: Matrix): Matrix {
  const n = h.length,
    a = matrices(b);
  const { add, mul, neg, inverse } = b;
  if (equal(u, identity(n))) {
    return a.solve(transport(b, h, target ?? standardForm(b, n, sp), sp)).inverse;
  }
  const N = u.map((r, i) => r.map((x, j) => add(x, neg(Number(i === j)))));
  let v: number[] = [];
  let power = N;
  for (let k = 0; k < n; k++) {
    const j = power.find((r) => r.some((x) => x !== 0))?.findIndex((x) => x !== 0);
    if (j === undefined) {
      break;
    }
    v = power.map((r) => r[j]);
    power = a.times(power, N);
  }
  function dual(x: number[]) {
    return h.map((_, j) => x.reduce((s, y, i) => add(s, mul(y, h[i][j])), 0));
  }
  const r = dual(v),
    i = r.findIndex((x) => x !== 0);
  let w = identity(n)[i].map((x) => mul(x, inverse(r[i])));
  if (!sp) {
    const c = neg(mul(mul(w[i], w[i]), mul(h[i][i], inverse(2))));
    w = w.map((x, j) => add(x, mul(c, v[j])));
  }
  const s = dual(w);
  // Project coordinate vectors along v,w. Delete a nonsingular minor.
  const j = v.findIndex((t, k) => k !== i && t !== 0);
  const rest = identity(n)
    .map((e, k) =>
      e.map((x, l) => {
        let c = mul(s[k], v[l]);
        if (!sp) {
          c = neg(c);
        }
        return add(add(x, c), neg(mul(r[k], w[l])));
      }),
    )
    .filter((_, k) => k !== i && k !== j);
  const P = a.star([v, ...rest, w]);
  function inside(A: Matrix) {
    return A.slice(1, -1).map((x) => x.slice(1, -1));
  }
  let restricted;
  if (target !== undefined) {
    restricted = inside(target);
  }
  const inner = flag(
    b,
    inside(a.conjugate(a.solve(P).inverse, u)),
    inside(a.times(a.star(P), a.times(h, P))),
    sp,
    restricted,
  );
  return a.times(P, direct([[[1]], inner, [[1]]]));
}

/** Rational classical chain label in the ordinary F4 local tables.
 * Single Sp marks surviving a common diagonal action on 42 specify
 * relative sign. The external regular plane fixes that action. */
export function chain(label: string, rank: number): Block {
  const zero = label.startsWith('(22)');
  const text = label.replace('(22)', '22');
  const part = text.split('(')[0].split('').map(Number);
  const signs: (1 | -1)[] = Array.from(new Set(part.filter((d) => d % 2 === 0)), () => 1);
  const marks = text.match(/\(([^()]*)\)$/)?.[1].split(',') ?? [];
  for (const [i, m] of marks.entries()) {
    if (m === '2') {
      signs[signs.length - marks.length + i] = -1;
    }
  }
  const epsilonZeroParts: number[] = [];
  if (zero) {
    epsilonZeroParts.push(2);
  }
  return {
    kind: 'block',
    label,
    partition: part,
    sign: 1,
    rank,
    signs,
    epsilonZeroParts,
    componentIndex: Number(marks[0] === '2'),
  };
}

export function triangular(b: Field, m: Block, sp: boolean) {
  const list = fixed(b, m, sp),
    a = matrices(b);
  const u = direct(list.map((x) => x.u)),
    h = direct(list.map((x) => x.h));
  const p = flag(b, u, h, sp);
  if (!equal(a.times(a.star(p), a.times(h, p)), standardForm(b, u.length, sp))) {
    throw new Error('Classical flag does not preserve the local form');
  }
  const upper = a.conjugate(a.solve(p).inverse, u);
  if (upper.some((r, i) => r.some((x, j) => j <= i && x !== Number(i === j)))) {
    throw new Error('Local unipotent is outside the positive radical');
  }
  return upper;
}
