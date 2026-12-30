import type { OrdinaryFamily } from '../../index.js';
import type { Fields } from '../Field.js';
import type { NaturalModel } from '../NaturalStrings.js';
import type { OrdinaryF4Root } from '../Types.js';
import { descent } from './Descent.js';
import { longPair, positive, translate } from './Pair.js';
import { parameter } from './Roots.js';
import { fourth } from './Square.js';

type Chart = ReturnType<typeof descent>;

/** A rational product in a rank-two linear or unitary factor.
 * For the latter, correct reversal of the two simple roots in
 * their central root group. This works also in characteristic two. */
export function triple(
  d: Chart,
  q: number,
  i: number,
  j: number,
  k: number,
  label: string,
  shift: number,
) {
  const { R, w, scale, coefficient } = d,
    { E, a, evaluate } = R;
  if (label === '111') {
    return [];
  }
  if (label === '21') {
    return [positive(k, scale(k))];
  }
  if (w[i] === i) {
    let u = [positive(i, scale(i)), positive(j, scale(j))];
    if (shift !== 0) {
      u = translate(d, q, j, u, shift);
    }
    return u;
  }
  let u = [positive(i), positive(j, coefficient(i, j))];
  if (shift !== 0) {
    u = translate(d, q, j, u, shift);
  }
  const g = evaluate(u),
    h = evaluate(u.slice().reverse());
  const c = parameter(R, k, a.times(a.solve(g).inverse, h));
  const z = E.generator;
  const t = E.mul(c, E.mul(z, E.inverse(E.add(z, E.neg(E.pow(z, q))))));
  return [...u, positive(k, t)];
}

function four(d: Chart, b: Fields['base'], label: string, j: number): OrdinaryF4Root[] {
  const { w, scale, coefficient, R } = d,
    { E } = R,
    q = b.size;
  if (label === '1111') {
    return [];
  }
  if (label === '211') {
    return [positive(23, scale(23))];
  }
  if (label === '31' && w[0] === 0) {
    return [positive(0, scale(0)), positive(1, scale(1))];
  }
  const ends = longPair(d, q, true, j);
  if (label === '22') {
    return ends;
  }
  const half = ends.map((x) => positive(x.root, E.mul(x.parameter, E.inverse(2))));
  if (label === '4') {
    return [...half, positive(1, scale(1)), ...half];
  }
  // For 31 use the two exchanged ends and the exchanged height-two
  // roots. Ensure that the square has a nonzero top-right entry.
  for (const t of [1, E.generator]) {
    const middle = [positive(4, t), positive(22, E.mul(coefficient(4, 22), E.pow(t, q)))];
    const word = [...half, ...middle, ...half];
    // Test the anticommutator in its defining module via the two root brackets.
    const [x, y] = ends,
      [a, c] = middle;
    function bracket(v: OrdinaryF4Root, z: OrdinaryF4Root) {
      const s = R.evaluate([v, z]),
        r = R.evaluate([z, v]);
      return parameter(R, 23, R.a.times(s, R.a.solve(r).inverse));
    }
    if (bracket(x, c) !== bracket(y, a)) {
      return word;
    }
  }
  throw new Error('No unitary 31 trace');
}

function paired(d: Chart, q: number, t: string, parts: string[], j: number) {
  const exchange = d.w[1] === 23;
  const spectator = t.includes('~');
  const u: OrdinaryF4Root[] = [];
  if (j >= 0) {
    u.push(...longPair(d, q, false, j));
  } else if (!exchange) {
    if (parts[0] === '2') {
      u.push(positive(1, d.scale(1)));
    }
    if (parts.at(-1) === '2') {
      u.push(positive(23, d.scale(23)));
    }
  }
  if (spectator && parts[1] === '2') {
    u.push(positive(3, d.scale(3)));
  }
  return u;
}

export function linearChart(model: NaturalModel, tower: Fields, f: OrdinaryFamily) {
  const domain = f.domain;
  if (domain.kind !== 'smith' || domain.embedding === undefined) {
    return undefined;
  }
  const t = domain.centralizerType;
  if (!/^~?A[123](\+~?A[12])*$/.test(t)) {
    return undefined;
  }
  const { twist } = domain.embedding;
  const d = descent(model, tower, twist);
  const b = tower.base,
    q = b.size;
  const [label, suffix] = f.label.split('@'),
    parts = label.split(',');
  let j = -1;
  if (suffix !== undefined) {
    j = Number(suffix);
  }
  if (t === 'A1+A1' || t === 'A1+~A1+A1') {
    return d.finish(paired(d, q, t, parts, j));
  }
  if (t.startsWith('A3')) {
    if (label === '4,2') {
      return fourth(d, model, b, j);
    }
    const u = four(d, b, parts[0], j);
    if (parts[1] === '2') {
      u.push(positive(3, d.scale(3)));
    }
    return d.finish(u);
  }
  const word: OrdinaryF4Root[] = [];
  for (const [i, type] of t.split('+').entries()) {
    if (type === 'A2') {
      if (t === 'A2+~A2') {
        word.push(...triple(d, q, 0, 22, 23, parts[i], Math.max(0, j)));
      } else {
        word.push(...triple(d, q, 0, 1, 4, parts[i], 0));
      }
    } else if (type === '~A2') {
      word.push(...triple(d, q, 2, 3, 6, parts[i], 0));
    } else if (parts[i] === '2') {
      let root = 0;
      if (type === '~A1') {
        root = 3;
        if (t === 'A1+~A1' || t === '~A1') {
          root = 2;
        }
      }
      word.push(positive(root, d.scale(root)));
    }
  }
  return d.finish(word);
}
