import type { OrdinaryFamily } from '../../index.js';
import { coefficients } from '../../../unipotent/class-functions/selection/Multiplicity.js';
import { e6Class } from '../../ExceptionalClasses.js';
import { fields, type Field } from '../Field.js';
import { identity, matrices, type Matrix } from '../Matrix.js';
import { forms } from '../f4/Pencil.js';
import { arrows, action, type Factor } from './Roots.js';
import type { Group } from './Lift.js';
import type { Module } from './Module.js';

export function coordinate(m: Module, E: Field, r: number, u: Matrix) {
  const { high, low, sign } = arrows(m)[r][0];
  const c = u[high][low];
  if (sign === -1) {
    return E.neg(c);
  }
  return c;
}

export function rootAt(m: Module, simple: number[]) {
  const i = m.datum.roots.findIndex((w) => w.every((x, j) => x === Number(simple.includes(j))));
  if (i < 0) {
    throw new Error('Expected a positive E6 root');
  }
  return i;
}

/** The three mirrors orthogonal to α₂+α₄ in the graph-fixed D₄
 * give the diagram interchange on the standard A₂. Conjugate
 * each rank-one string so its two columns return to one another.
 * The two orders UV, VU differ only in the highest-root subgroup. */
function interchange(m: Module, q: number, mode: 'A2' | 'A2+A1' | 'A4' = 'A2') {
  const extra = mode !== 'A2';
  const b = fields(q, false).base,
    E = fields(q, true).base;
  const z = E.generator,
    zq = E.pow(z, q),
    { add, mul, neg } = E;
  const a = matrices(E),
    n = m.weights.length;
  const delta = E.inverse(add(zq, neg(z)));
  let H = identity(n);
  const roots = m.datum.roots.slice(0, m.datum.N);
  const mirrors = roots.flatMap((w, i) => {
    if (mode === 'A4') {
      if (i === 3) {
        return [i];
      }
      return [];
    }
    if (extra) {
      if (w.join('') === '111211') {
        return [i];
      }
      return [];
    }
    if (!w.every((x, j) => x === w[m.graph[j]])) {
      return [];
    }
    const h = w.reduce((s, x, j) => s + x * (m.K[1][j] + m.K[3][j]), 0);
    if (h === 0) {
      return [i];
    }
    return [];
  });
  if (mirrors.length !== 3 - 2 * Number(extra)) {
    throw new Error('Incorrect number of commuting mirrors');
  }
  for (const r of mirrors) {
    const g = identity(n);
    for (const { high, low, sign } of arrows(m)[r]) {
      const c = [neg(1), 1][Number(sign === 1)];
      g[high][low] = mul(c, delta);
      g[low][high] = mul(c, z);
      g[low][low] = mul(delta, zq);
    }
    H = a.times(H, g);
  }
  const X = action(m, E);
  let first = 1,
    other = 3;
  if (extra) {
    first = 2;
    other = roots.findIndex((w) => w.join('') === '111221');
    if (mode === 'A4') {
      other = rootAt(m, [3, 4]);
    }
  }
  const u = X.word([{ root: first, parameter: 1 }]);
  const U = a.conjugate(H, u);
  const graph = a.conjugate(H, X.word([{ root: m.graph[first], parameter: 1 }]));
  const V = graph.map((row) => row.map((x) => E.pow(x, q)));
  const v = a.conjugate(a.solve(H).inverse, V);
  const parameter = coordinate(m, E, other, v);
  const sum = roots[other].map((x, j) => x + Number(j === first)).join();
  const r = roots.findIndex((w) => w.join() === sum);
  const uv = a.times(u, v),
    vu = a.times(v, u);
  // t+t^q=1. The affine combination t UV + t^q VU belongs
  // to the group since the highest root acts by strings of length two.
  let t = 1;
  if (b.data.characteristic === 2) {
    t = mul(z, delta);
  } else {
    t = E.inverse(add(1, 1));
  }
  const c = mul(add(1, neg(t)), add(coordinate(m, E, r, vu), neg(coordinate(m, E, r, uv))));
  const word = [
    { root: first, parameter: 1 },
    { root: other, parameter },
    { root: r, parameter: c },
  ];
  const matrix = a.conjugate(H, X.word(word));
  const A = a.times(U, V),
    B = a.times(V, U);
  if (
    parameter === 0 ||
    matrix.some((row, i) =>
      row.some(
        (x, j) => (!extra && x >= q) || x !== add(B[i][j], mul(t, add(A[i][j], neg(B[i][j])))),
      ),
    )
  ) {
    throw new Error('The A2 opposition word failed quadratic descent');
  }
  if (mode === 'A2+A1') {
    word.push({ root: 1, parameter: 1 });
  }
  if (mode === 'A4') {
    word.push({ root: 0, parameter: 1 }, { root: 5, parameter: 1 });
  }
  return { word, matrix: a.conjugate(H, X.word(word)), rotation: { field: E.data, conjugator: H } };
}

/** In degree one at node four the Levi acts on a pair of three
 * by three matrices. Read the 18 Chevalley signs on the image
 * of a decomposable tensor. Symmetric input ensures graph descent. */
export function pencil(m: Module, q: number, cycle: string) {
  const tower = fields(q, false);
  const b = tower.base,
    a = matrices(b);
  const X = action(m, b);
  const simple = (nodes: number[]) => X.word(nodes.map((root) => ({ root, parameter: 1 })));
  const tensor = a.conjugate(simple([0, 2, 5, 4, 1]), simple([3]));
  const pair = forms(tower, cycle);
  const word: Factor[] = [];
  function append(k: number, i: number, j: number) {
    const nodes = [3, ...[2, 0].slice(0, i), ...[4, 5].slice(0, j), ...[1].slice(0, k)];
    const root = rootAt(m, nodes);
    const sign = coordinate(m, b, root, tensor);
    if (sign === 0) {
      throw new Error('Zero entry of the Levi tensor');
    }
    const parameter = b.mul(sign, pair[k][i][j]);
    if (parameter !== 0) {
      word.push({ root, parameter });
    }
  }
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 3; i++) {
      for (let j = i; j < 3; j++) {
        append(k, i, j);
        if (i !== j) {
          append(k, j, i);
        }
      }
    }
  }
  return { word, matrix: X.word(word), rotation: undefined };
}

/** Check the component using the actual centralizer order in the
 * selected isogeny. Under the graph action the A₂ factors exchange
 * and the torus at D₄(a₁) acquires the scalar −1. */
export function packet(
  m: Module,
  g: Group,
  f: OrdinaryFamily,
  q: number,
  restriction?: { numerator: bigint; denominator: bigint },
) {
  if (
    g.kind !== 'e6' ||
    f.domain.kind !== 'exceptional-centre' ||
    f.domain.centralizerType !== 'E6'
  ) {
    return undefined;
  }
  const name = e6Class(g, Number(f.label.slice(1)));
  if (g.form === 'twisted' && (name === 'A2+A1' || name === 'A4')) {
    return interchange(m, q, name);
  }
  if (name === undefined || (!name.startsWith('A2:') && !name.startsWith('D4(a1):'))) {
    return undefined;
  }
  const Q = BigInt(q),
    twisted = g.form === 'twisted',
    delta = 1n - 2n * BigInt(twisted);
  const N = Q - delta;
  let size = coefficients(f.centralizerOrder!).evaluate(Q).toBigInt();
  if (restriction !== undefined) {
    const { numerator, denominator } = restriction;
    if ((size * numerator) % denominator !== 0n) {
      throw new Error('Nonintegral E6 centralizer order');
    }
    size = (size * numerator) / denominator;
  }
  if (g.isogeny === 'regular') {
    size /= N;
  }
  if (g.isogeny === 'simple' && N % 3n === 0n) {
    size *= 3n;
  }
  if (name.startsWith('A2:')) {
    const base = 2n * Q ** 26n;
    const split = base * (Q ** 2n - 1n) ** 2n * (Q ** 3n - delta) ** 2n;
    const exchanged = base * (Q ** 4n - 1n) * (Q ** 6n - 1n);
    if (size !== split && size !== exchanged) {
      throw new Error('Unexpected A2 centralizer');
    }
    if ((size === exchanged) !== twisted) {
      return interchange(m, q);
    }
    const word = [
      { root: 1, parameter: 1 },
      { root: 3, parameter: 1 },
    ];
    return { word, matrix: action(m, fields(q, false).base).word(word), rotation: undefined };
  }
  const types = [
    { cycle: '111', n: 6n * N ** 2n },
    { cycle: '21', n: 2n * (Q ** 2n - 1n) },
    { cycle: '3', n: 3n * (Q ** 2n + delta * Q + 1n) },
  ];
  const selected = types.filter((t) => t.n * Q ** 18n === size);
  const cycle = ['111', '21', '3'][['D4(a1):1', 'D4(a1):(12)', 'D4(a1):(123)'].indexOf(name)];
  if (!selected.some((t) => t.cycle === cycle)) {
    throw new Error('Unexpected D4(a1) centralizer ' + name + ' at ' + q + ' of size ' + size);
  }
  return pencil(m, q, cycle);
}
