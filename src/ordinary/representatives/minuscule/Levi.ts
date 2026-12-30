import type { OrdinaryFamily, OrdinaryE6Group } from '../../index.js';
import type { Field } from '../Field.js';
import { equal, identity, matrices, table, type Matrix } from '../Matrix.js';
import { minuscule, type Module } from './Module.js';
import { arrows } from './Roots.js';
import type { Group, lift } from './Lift.js';
import { factors } from './Local.js';
import { localWord } from './Unipotent.js';
import { plan } from './DescentPlan.js';
import { frame } from './Frame.js';

/** Restrict V(ω₇) to an E₆ Levi. The signs on its two minuscule
 * summands are forced by the simple arrows. The two remaining
 * weights are fixed. */
function include(m: Module, E: Field, nodes: number[], scales: number[], u: Matrix) {
  const N = minuscule(6),
    R = arrows(m),
    a = matrices(E);
  const action = identity(56);
  const keys = new Map(
    m.weights.map((w, i) => [
      nodes.map((r) => m.datum.roots[r].reduce((s, c, j) => s + c * w[j], 0)).join(),
      i,
    ]),
  );
  const seen = new Set<number>();
  for (const sign of [1, -1]) {
    const embedding = N.weights.map((w) => keys.get(w.map((x) => sign * x).join())!);
    for (const i of embedding) {
      seen.add(i);
    }
    const c = Array<number>(27).fill(0);
    c[0] = 1;
    for (let k = 0; k < 27; k++) {
      let changed = false;
      for (const [i, pairs] of N.pairs.entries()) {
        for (const pair of pairs) {
          let { high, low } = pair;
          if (sign < 0) {
            [low, high] = [high, low];
          }
          const edge = R[nodes[i]].find(
            (e) => e.high === embedding[high] && e.low === embedding[low],
          );
          if (edge === undefined) {
            throw new Error('Missing Levi string');
          }
          let t = scales[i];
          if (edge.sign !== sign) {
            t = E.neg(t);
          }
          if (c[high] === 0 && c[low] !== 0) {
            changed = true;
            c[high] = E.mul(c[low], t);
          } else if (c[low] === 0 && c[high] !== 0) {
            changed = true;
            c[low] = E.mul(c[high], E.inverse(t));
          } else if (c[high] !== E.mul(t, c[low])) {
            throw new Error('Inconsistent E6 weight calibration');
          }
        }
      }
      if (!changed) {
        break;
      }
    }
    let v = u;
    if (sign < 0) {
      v = a.star(a.solve(u).inverse);
    }
    for (const [i, r] of embedding.entries()) {
      for (const [j, s] of embedding.entries()) {
        action[r][s] = E.mul(v[i][j], E.mul(c[i], E.inverse(c[j])));
      }
    }
  }
  if (seen.size !== 54) {
    throw new Error('Invalid restriction to E6');
  }
  return action;
}

export function levi(
  m: Module,
  g: Group,
  f: OrdinaryFamily,
  b: Field,
  q: number,
  t: ReturnType<typeof lift>,
) {
  const d = f.domain;
  if (
    g.kind !== 'e7' ||
    d.kind !== 'exceptional-centre' ||
    d.embedding === undefined ||
    d.centralizerType !== 'E6' ||
    d.componentOrder === 3
  ) {
    return undefined;
  }
  const [{ cycle, reversed }] = factors(m, g, f),
    nodes = cycle[0];
  const p = plan(m, d.embedding.twist, false, nodes);
  if (p === undefined) {
    return undefined;
  }
  const { H, E, pin, descend } = frame(m, q, b, p);
  const N = minuscule(6),
    twisted = reversed;
  if (E.size !== q ** (1 + Number(twisted))) {
    throw new Error('Unexpected E6 splitting degree');
  }
  const scales = Array<number>(6).fill(0);
  for (const [i, r] of nodes.entries()) {
    let j = i;
    if (twisted) {
      j = N.graph[i];
    }
    if (p.target[r] !== nodes[j]) {
      throw new Error('Incorrect E6 graph action');
    }
    if (j === i) {
      scales[i] = pin([r])[0];
    } else if (i < j) {
      [scales[i], scales[j]] = pin([r, nodes[j]]);
    }
  }
  const form = (['split', 'twisted'] as const)[Number(twisted)];
  const base = { kind: 'e6', form, isogeny: 'adjoint' } as const;
  let local: OrdinaryE6Group;
  if (g.characteristic === 2) {
    local = { ...base, characteristic: 2, qMod3: g.qMod3 };
  } else {
    local = { ...base, characteristic: 0, qMod3: (g.qMod12 % 3) as 0 | 1 | 2 };
  }
  let numerator = 1n,
    denominator = BigInt(q - 1 + 2 * Number(twisted));
  if (g.isogeny === 'regular') {
    denominator *= BigInt(q - 1);
  }
  if (g.isogeny === 'simple' && g.characteristic !== 2) {
    numerator = 2n;
  }
  if (d.componentOrder === 2) {
    // Graph opposition fixes every E6 column, including the cubic
    // marks at three. Its transporter exchanges the two scalar lifts
    // of the involution. It centralizes the projective image only.
    if (g.isogeny === 'adjoint' || g.isogeny === 'simple') {
      denominator *= 2n;
    }
  }
  const x = localWord(N, local, f, E, q, { numerator, denominator });
  if (x === undefined) {
    return undefined;
  }
  const ambient = include(m, E, nodes, scales, x.matrix);
  const values = t.turns.map(E.at);
  const semisimple = descend(table(56, (i, j) => Number(i === j) * values[i]));
  const unipotent = descend(ambient);
  const a = matrices(b);
  if (d.componentOrder === 2) {
    // On the two 28-spaces the eigenvalues are ±sqrt(−multiplier).
    // Their exchange is the graph automorphism on the two 27s.
    const v = b.neg(b.at(t.scalar.mul(2)));
    if (
      (b.pow(v, (q - 1) / 2) !== 1) !== twisted ||
      !equal(
        a.times(semisimple, semisimple),
        table(56, (i, j) => Number(i === j) * v),
      )
    ) {
      throw new Error('Incorrect E6 involution return');
    }
  }
  if (!equal(a.power(unipotent, BigInt(b.data.characteristic) ** 6n), identity(56))) {
    throw new Error('The E6 factor is not unipotent');
  }
  return {
    semisimple,
    unipotent,
    chart: { twisted, field: E.data, matrix: x.matrix, conjugator: H, nodes, scales },
  };
}
