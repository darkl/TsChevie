import type { OrdinaryFamily } from '../../index.js';
import type { Field } from '../Field.js';
import { identity, equal, table, direct, matrices, type Matrix } from '../Matrix.js';
import { unitaryChains } from '../Unitary.js';
import type { Module } from './Module.js';
import type { Group, lift } from './Lift.js';
import { factors, marked } from './Local.js';
import { action, arrows, type Factor } from './Roots.js';
import { quadraticMark, quartet, unitaryPairs } from './Quartet.js';
import { cubicMark, conjugation } from './CubicMark.js';
import { orientTriples, tripleMark } from './Triple.js';
import { plan } from './DescentPlan.js';
import { frame } from './Frame.js';

/** Assemble an upper triangular element in the pinned unitary
 * return. Order each chain by weight, pairing the outer levels
 * and changing basis only on the middle weight space. */
export function unitary(E: Field, Q: number, parts: number[]) {
  const a = matrices(E, Q),
    z = E.pow(E.generator, (E.size - 1) / (Q * Q - 1));
  const { form, unipotent, orthonormal } = unitaryChains(E, Q, a, z);
  const U = direct(parts.map(unipotent)),
    D = direct(parts.map(form)),
    n = D.length;
  const H = form(n),
    P = table(n, () => 0);
  const mid: number[] = [];
  let k = 0,
    j = 0;
  for (const d of parts) {
    for (let i = 0; i < d - 1 - i; i++) {
      P[j][k + i] = 1;
      P[n - 1 - j][k + d - 1 - i] = E.mul(E.inverse(H[j][n - 1 - j]), D[k + i][k + d - 1 - i]);
      j++;
    }
    if (d % 2 !== 0) {
      mid.push(k + (d - 1) / 2);
    }
    k += d;
  }
  if (mid.length > 0) {
    const source = orthonormal(table(mid.length, (r, s) => D[mid[r]][mid[s]]));
    const target = orthonormal(table(mid.length, (r, s) => H[j + r][j + s]));
    const T = a.times(target, a.solve(source).inverse);
    for (const [r, row] of T.entries()) {
      for (const [s, v] of row.entries()) {
        P[j + r][mid[s]] = v;
      }
    }
  }
  if (!equal(a.times(a.star(P), a.times(H, P)), D)) {
    throw new Error('Incorrect unitary middle space');
  }
  const g = a.conjugate(P, U);
  a.checkForm(g, H);
  return g;
}

/** x_{ij} = [x_{i,j−1},x_{j−1,j}]. Read the sign from
 * one weight string, in the transported simple pinning. */
export function expand(m: Module, E: Field, nodes: number[], scale: number[], u: Matrix) {
  const { mul, neg, add } = E,
    R = arrows(m);
  const word: Factor[] = [];
  const n = u.length;
  const v = u.map((row) => row.slice());
  for (let i = 0; i < n; i++) {
    let root = nodes[i],
      t = scale[i];
    for (let j = i + 1; j < n; j++) {
      if (j > i + 1) {
        const s = nodes[j - 1],
          w = m.datum.roots[root].map((x, k) => x + m.datum.roots[s][k]).join();
        const h = m.datum.roots.findIndex((r) => r.join() === w);
        if (h < 0 || h >= R.length) {
          throw new Error('Expected a chain of positive roots');
        }
        const { high, low, sign } = R[h][0];
        function entry(r: number, k: number) {
          const a = R[r].find((e) => e.high === high),
            b = R[k].find((e) => e.low === low);
          if (a === undefined || b === undefined || a.low !== b.high) {
            return 0;
          }
          return a.sign * b.sign;
        }
        const c = sign * (entry(root, s) - entry(s, root));
        if (Math.abs(c) !== 1) {
          throw new Error('Missing minuscule bracket');
        }
        root = h;
        t = mul(t, scale[j - 1]);
        if (c < 0) {
          t = neg(t);
        }
      }
      const a = v[i][j];
      if (a !== 0) {
        word.push({ root, parameter: mul(t, a) });
        v[i] = v[i].map((x, l) => add(x, neg(mul(a, v[j][l]))));
      }
    }
  }
  if (!equal(v, identity(n))) {
    throw new Error('Expected an upper unitriangular matrix');
  }
  return word;
}

/** Independent partitions on rational linear or unitary factors.
 * The normalizer action may rotate several copies of each diagram. */
export function mixed(
  m: Module,
  g: Group,
  f: OrdinaryFamily,
  b: Field,
  q: number,
  t: ReturnType<typeof lift>,
) {
  const d = f.domain;
  const cubic = cubicMark(f),
    triple = tripleMark(g, f);
  let quadratic = quadraticMark(g, f);
  if (triple !== undefined) {
    quadratic = f.marks.find((t) => t.kind === 'e7-column')!.reference.quadratic;
  }
  if (
    d.kind !== 'exceptional-centre' ||
    d.embedding === undefined ||
    (marked(g, f) && triple === undefined && quadratic === undefined && cubic === undefined) ||
    !/^A[1-7](\+A[1-7])*$/.test(d.centralizerType)
  ) {
    return undefined;
  }
  const partsList = factors(m, g, f);
  const p = plan(
    m,
    d.embedding.twist,
    t.twisted,
    partsList.flatMap((v) => v.cycle.flat()),
  );
  if (p === undefined) {
    return undefined;
  }
  const transport = frame(m, q, b, p, cubic !== undefined && g.characteristic !== 2),
    { E, H, descend, pin } = transport;
  let matching;
  let label = f.label.split('@')[0];
  if (quadratic !== undefined) {
    matching = quartet(m, g, f, q, partsList, p.target, transport, quadratic);
    label = label.slice(0, -1);
  }
  const words: Factor[] = [];
  let shift: ((r: number) => number) | undefined;
  if (cubic !== undefined) {
    shift = conjugation(m, t, E, q, p.target, cubic);
  }
  const factorsAt = new Map<number, number>();
  for (const root of partsList.flatMap((part) => part.cycle.flat())) {
    if (factorsAt.has(root)) {
      continue;
    }
    const orbit = [root];
    while (p.target[orbit.at(-1)!] !== root) {
      orbit.push(p.target[orbit.at(-1)!]);
    }
    const x = pin(orbit);
    for (const [k, r] of orbit.entries()) {
      let value = matching?.scales.get(r) ?? x[k];
      if (shift !== undefined) {
        value = E.mul(value, shift(r));
      }
      factorsAt.set(r, value);
    }
  }
  const names = label.split(',');
  let triples;
  if (triple !== undefined) {
    triples = orientTriples(m, q, t, p.target, transport, triple, partsList, names, factorsAt);
  }
  for (const [i, { cycle, reversed }] of partsList.entries()) {
    const nodes = cycle[0],
      length = cycle.length;
    const parts = names[i].split('').map(Number);
    if (parts.reduce((s, x) => s + x, 0) !== nodes.length + 1) {
      throw new Error('Incorrect A partition');
    }
    const columns = nodes.map((r) => {
      const orbit = [r];
      while (p.target[orbit.at(-1)!] !== r) {
        orbit.push(p.target[orbit.at(-1)!]);
      }
      return orbit;
    });
    let u = identity(nodes.length + 1);
    if (reversed) {
      if (matching?.scales.has(nodes[0]) || triples?.some((t) => t.nodes.includes(nodes[0]))) {
        u = unitaryPairs(E, parts);
      } else if (cubic !== undefined && g.characteristic !== 2 && parts.some((d) => d % 3 === 0)) {
        if (parts.length !== 1 && parts.join('') !== '33') {
          throw new Error('Invalid cubic partition');
        }
        u = direct(parts.map((d) => unitaryPairs(E, [d])));
      } else if (cubic !== undefined && parts.join('') === '33') {
        const chain = unitary(E, q ** length, [3]);
        u = direct([chain, chain]);
      } else {
        u = unitary(E, q ** length, parts);
      }
    } else {
      let start = 0;
      for (const d of parts) {
        for (let j = start; j < start + d - 1; j++) {
          u[j][j + 1] = 1;
        }
        start += d;
      }
    }
    for (let k = 0; k < length; k++) {
      const frame = columns.map((w) => w[k]);
      words.push(
        ...expand(
          m,
          E,
          frame,
          frame.map((r) => factorsAt.get(r)!),
          u,
        ),
      );
      u = u.map((row) => row.map((x) => E.pow(x, q)));
    }
  }
  const values = t.turns.map(E.at);
  const diagonal = table(values.length, (i, j) => Number(i === j) * values[i]);
  const semisimple = descend(diagonal),
    unipotent = descend(action(m, E).word(words));
  return {
    semisimple,
    unipotent,
    chart: {
      word: words,
      translation: 0,
      ...(cubic !== undefined && { cubic }),
      ...(matching !== undefined && { quartet: matching.mark }),
      ...(triples !== undefined && { triples }),
      rotation: { field: E.data, conjugator: H },
    },
  };
}
