import type { OrdinaryFamily } from '../../index.js';
import { coefficients } from '../../../unipotent/class-functions/selection/Multiplicity.js';
import { parabolicLongestWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { Field } from '../Field.js';
import { matrices } from '../Matrix.js';
import type { Group } from './Lift.js';
import type { Module } from './Module.js';
import { marked } from './Local.js';
import { action, type Factor } from './Roots.js';
import { coordinate, rootAt } from './Packet.js';
import { plan } from './DescentPlan.js';
import { frame } from './Frame.js';
import { expand, unitary } from './Mixed.js';

interface Support {
  readonly nodes: number[];
  readonly second?: number[];
  readonly permutation?: boolean;
  readonly power: bigint;
  readonly degrees: bigint[];
}

// Reductive centralizers and component actions from Chevie.jl
// tbl/weyle7.jl (see LICENSES/Chevie.jl.txt). The A₆ pair occurs
// only in characteristic two. D₄(a₁) permutes three A₁ factors.
const fork = [1, 2, 3, 4];
const supports = new Map<string, Support>([
  ['A2', { nodes: [0, 2], power: 47n, degrees: [2n, 3n, 4n, 5n, 6n] }],
  ['A2+A1', { nodes: [0, 2], second: [1], power: 47n, degrees: [1n, 2n, 3n, 4n] }],
  ['A3+A2', { nodes: [0, 2, 3], second: [5, 6], power: 32n, degrees: [1n, 2n] }],
  ['A4', { nodes: [0, 2, 3, 4], power: 27n, degrees: [1n, 2n, 3n] }],
  ['A4+A1', { nodes: [0, 2, 3, 4], second: [6], power: 27n, degrees: [1n, 1n] }],
  ['A6', { nodes: [0, 2, 3, 4, 5, 6], power: 18n, degrees: [1n] }],
  ['D5(a1)', { nodes: [0, ...fork], power: 24n, degrees: [1n, 2n] }],
  ['E6(a1)', { nodes: [0, ...fork, 5], power: 14n, degrees: [1n] }],
  ['D4(a1)', { nodes: fork, permutation: true, power: 33n, degrees: [2n, 2n, 2n] }],
  ['D4(a1)+A1', { nodes: fork, permutation: true, second: [6], power: 33n, degrees: [2n, 2n] }],
]);

function check(g: Group, f: OrdinaryFamily, Q: bigint, data: Support, cycle: number) {
  const { permutation, second, power, degrees } = data;
  let size = coefficients(f.centralizerOrder!).evaluate(Q).toBigInt();
  if (g.isogeny === 'simple' && g.characteristic !== 2) {
    size *= 2n;
  }
  let order = Q ** power;
  if (g.isogeny === 'regular') {
    order *= Q - 1n;
  }
  if (permutation === true) {
    const factors = BigInt(degrees.length - cycle - 1);
    order *= (Q ** 2n - 1n) ** factors * (Q ** BigInt(2 * (cycle + 1)) - 1n);
    if (second === undefined) {
      order *= [6n, 2n, 3n][cycle];
    } else {
      order *= 2n;
    }
  } else {
    const sign = 1n - 2n * BigInt(cycle);
    order *= 2n * degrees.reduce((v, d) => v * (Q ** d - sign ** d), 1n);
  }
  if (size !== order) {
    throw new Error('Inconsistent E7 centralizer order for ' + f.label + ' at ' + Q);
  }
}

/** Three distinct lines in the standard two-space at α₄.
 * The arms in each of the two layers commute, so order them
 * by layer to obtain a word fixed by the pinned return. */
function lines(m: Module, E: Field, q: number, nodes: number[], target: number[], c: number[]) {
  const X = action(m, E),
    a = matrices(E);
  const first: Factor[] = [],
    second: Factor[] = [];
  const x = X.word([{ root: 3, parameter: c[3] }]);
  const arms = [1, 2, 4];
  const moving = arms.filter((i) => target[i] !== i);
  const slopes = new Map<number, number>();
  if (moving.length === 0) {
    slopes.set(1, 0);
    slopes.set(2, 1);
  } else {
    let i = moving[0],
      z = E.generator;
    for (let j = 0; j < moving.length; j++) {
      slopes.set(i, z);
      z = E.pow(z, q);
      i = target[i];
    }
  }
  if (new Set(arms.map((r) => slopes.get(r))).size !== 3) {
    throw new Error('Degenerate Levi lines');
  }
  for (const r of arms) {
    const v = { root: r, parameter: c[r] };
    const slope = slopes.get(r);
    if (slope !== undefined) {
      first.push(v);
    }
    if (slope !== 0) {
      const root = rootAt(m, [r, 3]);
      const t = coordinate(m, E, root, a.conjugate(x, X.word([v])));
      if (t === 0) {
        throw new Error('Missing arm bracket');
      }
      second.push({ root, parameter: E.mul(t, slope ?? 1) });
    }
  }
  const outside = nodes
    .filter((i) => !fork.includes(i))
    .map((root) => ({ root, parameter: c[root] }));
  return [...outside, ...first, ...second];
}

/** Opposition on the connected centre of a Bala–Carter Levi.
 * In E₇ the longest element is −1. Correcting by the Levi Weyl
 * group therefore inverts its centre and reverses the A chains.
 * For D₄ instead use the two adjacent D₅ longest elements. */
export function opposition(m: Module, g: Group, f: OrdinaryFamily, b: Field, q: number) {
  if (
    g.kind !== 'e7' ||
    f.domain.kind !== 'exceptional-centre' ||
    f.domain.centralizerType !== 'E7' ||
    marked(g, f)
  ) {
    return undefined;
  }
  const [name, mark] = f.label.split(':');
  const data = supports.get(name);
  if (
    data === undefined ||
    (name === 'A6' && g.characteristic !== 2) ||
    (name === 'A3+A2' && g.characteristic === 2)
  ) {
    return undefined;
  }
  let cycle = Number(mark);
  if (g.characteristic === 2) {
    cycle = ['1', '(12)', '(123)'].indexOf(mark);
  }
  if (!Number.isInteger(cycle) || cycle < 0 || cycle > 1 + Number(name === 'D4(a1)')) {
    throw new Error('Unknown E7 component');
  }
  check(g, f, BigInt(q), data, cycle);
  const { nodes, second = [] } = data;
  const simple = [...nodes, ...second];
  const twist: number[] = [];
  if (cycle > 0) {
    let indices = m.order;
    if (data.permutation === true) {
      indices = [0, ...fork];
    }
    twist.push(...parabolicLongestWord(m.datum, indices));
    if (cycle === 2) {
      twist.push(...parabolicLongestWord(m.datum, [...fork, 5]));
    }
  }
  const p = plan(m, twist, false, simple);
  if (p === undefined || p.degree !== cycle + 1) {
    throw new Error('Missing rational E7 Levi return');
  }
  const { E, H, pin, descend } = frame(m, q, b, p);
  const c = Array<number>(m.rank).fill(0);
  for (const r of simple) {
    if (c[r] !== 0) {
      continue;
    }
    const orbit = [r];
    while (p.target[orbit.at(-1)!] !== r) {
      orbit.push(p.target[orbit.at(-1)!]);
    }
    const values = pin(orbit);
    for (const [j, h] of orbit.entries()) {
      c[h] = values[j];
    }
  }
  function chain(roots: number[]) {
    if (roots.length < 2 || cycle === 0) {
      return roots.map((root) => ({ root, parameter: c[root] }));
    }
    return expand(
      m,
      E,
      roots,
      roots.map((i) => c[i]),
      unitary(E, q, [roots.length + 1]),
    );
  }
  let word: Factor[];
  if (name.startsWith('A')) {
    word = chain(nodes);
  } else {
    word = lines(m, E, q, nodes, p.target, c);
  }
  word.push(...chain(second));
  const matrix = descend(action(m, E).word(word));
  if (cycle === 0) {
    return { word, matrix, rotation: undefined };
  }
  return { word, matrix, rotation: { field: E.data, conjugator: H } };
}
