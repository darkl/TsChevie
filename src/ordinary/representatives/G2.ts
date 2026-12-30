import type { OrdinaryFamily } from '../index.js';
import type { Field, Fields } from './Field.js';
import { identity, equal, matrices, table, type Matrix } from './Matrix.js';
import { naturalStrings, type NaturalModel } from './NaturalStrings.js';
import type { OrdinaryG2Root, OrdinaryG2Chart } from './Types.js';

type Name = OrdinaryG2Root['root'];

/** Integral divided-power string of beta under alpha, with
 * e_theta = [e_beta,e_gamma3]. The two short strings retain their
 * quadratic terms even in characteristic two. */
export function g2Root(model: NaturalModel, b: Field, { root, parameter: t }: OrdinaryG2Root) {
  const { add, mul, neg } = b;
  const x = identity(7);
  switch (root) {
    case 'alpha':
      return naturalStrings(model, b).root(1, t, 1);
    case 'beta':
      return naturalStrings(model, b).root(0, t, 1);
    case 'gamma1':
      x[0][2] = t;
      x[1][3] = x[4][6] = neg(t);
      x[3][5] = add(t, t);
      x[1][5] = neg(mul(t, t));
      break;
    case 'gamma2':
      x[0][3] = neg(t);
      x[1][4] = x[2][5] = t;
      x[3][6] = neg(add(t, t));
      x[0][6] = mul(t, t);
      break;
    case 'gamma3':
      x[0][4] = t;
      x[2][6] = neg(t);
      break;
    case 'theta':
      x[0][5] = x[1][6] = neg(t);
      break;
  }
  return x;
}

function entry(root: Name, parameter: number = 1): OrdinaryG2Root {
  return { root, parameter };
}

/** Scale the first power-basis vector of nonzero absolute trace. */
export function traceDigit(b: Field, target: number) {
  if (target === 0) {
    return 0;
  }
  const p = b.data.characteristic;
  for (let t = 1; t < b.size; t *= p) {
    let sum = 0,
      y = t;
    for (let i = 1; i < b.size; i *= p) {
      sum = b.add(sum, y);
      y = b.pow(y, p);
    }
    if (sum !== 0) {
      return b.mul(t, b.mul(target, b.inverse(sum)));
    }
  }
  throw new Error('The absolute trace was zero on a field basis');
}

/** In the radical modulo the highest root use the binary cubic
 * v0 X³ + 3v1 X²Y + 3v2 XY² + v3 Y³. Its projective roots carry
 * the permutation representation of the subregular component group. */
function cubic(tower: Fields, label: string) {
  const b = tower.base;
  const third = b.inverse(b.add(1, b.add(1, 1)));
  if (label === 'G2(a1)') {
    return [entry('gamma1'), entry('gamma2', b.neg(1))];
  }
  if (label === 'G2(a1)_(21)') {
    const [c, d] = tower.over(2).data.tower.at(-1)!.polynomial;
    return [entry('beta'), entry('gamma1', b.mul(d, third)), entry('gamma2', b.mul(c, third))];
  }
  if (label === 'G2(a1)_(3)') {
    const [c, d, e] = tower.over(3).data.tower.at(-1)!.polynomial;
    return [
      entry('beta'),
      entry('gamma1', b.mul(e, third)),
      entry('gamma2', b.mul(d, third)),
      entry('gamma3', c),
    ];
  }
  throw new RangeError('Unknown G2 subregular component');
}

function splitRoots(f: OrdinaryFamily, tower: Fields) {
  const b = tower.base,
    p = b.data.characteristic;
  const m = f.marks[0];
  if (m?.kind === 'regular') {
    let name: Name = 'gamma2';
    if (p === 3) {
      name = 'gamma3';
    }
    return [entry('beta'), entry(name, traceDigit(b, m.trace)), entry('alpha')];
  }
  if (m?.kind === 'involution' || m?.kind === 'subregular') {
    let t = 1;
    if (m.productSign === -1) {
      t = b.generator;
    }
    return [entry('beta'), entry('gamma2', t)];
  }
  if (m?.kind === 'order3') {
    return [entry('beta'), entry('gamma3', b.pow(b.generator, m.exponent))];
  }
  if (f.series === 'involution' && f.label === '11,2') {
    return [entry('gamma2')];
  }
  if (f.series === 'G2') {
    if (p === 3 && f.label === '~A1') {
      // At three a short root alone is (~A1)_3. The product with
      // the adjacent long root in the radical has dimension eight.
      return [entry('beta'), entry('gamma1')];
    }
    if (p !== 3 && f.label.startsWith('G2(a1)')) {
      return cubic(tower, f.label);
    }
  }
  return undefined;
}

/** Solve the Lang equation for the pinned unitary return in the
 * long A2. H has columns (1,z) and (1,z^q)/delta in the short SL2.
 * The additional torus cancels both cubic factors on the long roots. */
function unitary(model: NaturalModel, f: OrdinaryFamily, K: Field, q: number) {
  const { add, neg, mul, inverse, pow, generator: z } = K;
  const { root } = naturalStrings(model, K);
  const { times, solve, conjugate } = matrices(K);
  const y = pow(z, q),
    delta = add(y, neg(z));
  const d = neg(inverse(delta));
  const D = table(7, (i, j) => Number(i === j) * pow(d, [2, 1, 1, 0, -1, -1, -2][i]));
  const H = times(root(1, z, -1), root(1, inverse(delta), 1));
  const g = times(H, D);
  const n = times(
    solve(g).inverse,
    g.map((r) => r.map((x) => pow(x, q))),
  );
  const u = g2Root(model, K, entry('beta')),
    v = g2Root(model, K, entry('gamma3'));
  if (!equal(conjugate(n, u), v) || !equal(conjugate(n, v), u)) {
    throw new Error('The unitary return does not exchange the pinned roots');
  }
  if (f.label === '21') {
    return { conjugator: g, roots: [entry('theta', delta)] };
  }
  const m = f.marks[0];
  if (m?.kind !== 'order3') {
    throw new RangeError('Expected a long A2 component');
  }
  // (B/A)^(-(q+1)/3) = lambda^j and L+L^q=AB, including at two.
  const A = pow(z, -m.exponent),
    B = pow(A, q),
    AB = mul(A, B);
  const L = mul(AB, mul(z, inverse(add(z, y))));
  return {
    conjugator: g,
    roots: [entry('beta', A), entry('gamma3', B), entry('theta', add(L, neg(AB)))],
  };
}

/** Produce the non-simple rational G2 words. Matrices must descend
 * coefficient by coefficient after applying the displayed conjugator. */
export function g2Chart(model: NaturalModel, f: OrdinaryFamily, tower: Fields) {
  const q = tower.base.size;
  let b = tower.base,
    roots: OrdinaryG2Root[] | undefined,
    conjugator: Matrix | undefined;
  if (f.series === 'order3' && f.label !== '111' && q % 3 === 2) {
    b = tower.over(2);
    ({ roots, conjugator } = unitary(model, f, b, q));
  } else {
    roots = splitRoots(f, tower);
  }
  if (roots === undefined) {
    return undefined;
  }
  const chart: OrdinaryG2Chart = {
    field: b.data,
    roots: roots.filter((u) => u.parameter !== 0),
    ...(conjugator !== undefined && { conjugator }),
  };
  const a = matrices(b);
  const product = chart.roots.reduce((v, r) => a.times(v, g2Root(model, b, r)), identity(7));
  function descend(x: Matrix) {
    let g = x;
    if (conjugator !== undefined) {
      g = a.conjugate(conjugator, x);
    }
    if (g.some((row) => row.some((t) => t >= q))) {
      throw new Error('Failed rational descent in G2');
    }
    return g;
  }
  return { chart, field: b, descend, unipotent: descend(product) };
}
