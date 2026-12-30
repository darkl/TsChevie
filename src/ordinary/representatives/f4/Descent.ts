import { reflectionWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { Fields } from '../Field.js';
import { identity, type Matrix } from '../Matrix.js';
import type { NaturalModel } from '../NaturalStrings.js';
import type { OrdinaryF4Chart, OrdinaryF4Root } from '../Types.js';
import { action, f4Datum, parameter, rootSystem } from './Roots.js';
import { cubic } from './Cubic.js';
import { rotation } from './Rotation.js';

/** Peel commuting reflections. A short reflection may still act
 * as -1 on the *root group* of an orthogonal short root. */
function reflections(w: number[]) {
  const W = f4Datum(),
    out: number[] = [];
  for (let i = 0; i < 24; i++) {
    if (w[i] !== 24 + i) {
      continue;
    }
    out.push(i);
    const t = action(reflectionWord(W, i));
    w = w.map((j) => t[j]);
  }
  if (w.some((v, i) => v !== i)) {
    throw new RangeError('Unavailable F4 torus descent');
  }
  return out;
}

export function descent(model: NaturalModel, tower: Fields, twist: readonly number[]) {
  const b = tower.base,
    q = b.size,
    w = action(twist);
  let degree = 1;
  let h = w;
  while (h.some((v, i) => v !== i)) {
    h = h.map((i) => w[i]);
    degree++;
  }
  const E = tower.over(degree),
    R = rootSystem(model, E),
    { root, a, evaluate, lift } = R;
  let H = identity(26);
  function frob(g: Matrix) {
    return g.map((r) => r.map((x) => E.pow(x, q)));
  }
  function descend(g: Matrix) {
    let result = g;
    if (degree > 1) {
      result = a.conjugate(H, g);
    }
    if (result.some((r) => r.some((x) => x >= q))) {
      throw new Error('F4 factor failed rational descent');
    }
    return result;
  }
  function coefficient(i: number, j: number = i) {
    const n = a.times(a.solve(H).inverse, frob(H));
    if (j >= 24) {
      return parameter(R, j - 24, a.conjugate(n, root(i)), -1);
    }
    return parameter(R, j, a.conjugate(n, root(i)));
  }
  let z = E.generator;
  if (degree === 4 || degree === 6) {
    z = E.pow(z, (E.size - 1) / (q * q - 1));
  }
  const delta = E.add(E.pow(z, q), E.neg(z));
  function scale(i: number) {
    const c = coefficient(i);
    if (c === 1) {
      return 1;
    }
    if (c === E.neg(1) && delta !== 0) {
      return delta;
    }
    throw new Error('Missing rational pinning for a fixed root');
  }
  function reflect(i: number) {
    const u = scale(i);
    // Columns (1,z) and F(1,z)/delta in the rational rank-one frame.
    const B = a.times(root(i, E.mul(z, E.inverse(u)), -1), root(i, E.mul(u, E.inverse(delta))));
    H = a.times(H, B);
  }
  if (degree === 4) {
    if (w[1] === 23) {
      reflect(14);
    }
    const nodes = [15, 7];
    if (w[8] === 39) {
      nodes.splice(0, 2, 8, 3);
    }
    const steps = rotation(E, b, w[8] === 39);
    H = a.times(
      H,
      evaluate(
        lift(
          steps,
          nodes,
          nodes.map((i) => scale(i)),
        ),
      ),
    );
  } else if (degree === 3 || degree === 6) {
    const long = w[3] === 18 || w[3] === 20;
    const nodes = [0, 22];
    if (long) {
      nodes.splice(0, 2, 3, 18);
    }
    let dual: number[] | undefined;
    if (degree === 6) {
      for (const i of reflections(w.map((k) => w[w[k]]))) {
        reflect(i);
      }
      dual = nodes.map((i) => coefficient(i, 24 + i));
    }
    H = a.times(H, evaluate(lift(cubic(E, q, long, dual), nodes)));
  } else {
    for (const i of reflections(w)) {
      reflect(i);
    }
  }
  function finish(word: OrdinaryF4Root[], classical?: Matrix) {
    const chart: OrdinaryF4Chart = {
      word,
      field: E.data,
      ...(degree > 1 && { conjugator: H }),
      ...(classical !== undefined && { classical }),
    };
    return { field: E, descend, unipotent: descend(evaluate(word)), chart };
  }
  return { R, w, scale, coefficient, finish };
}
