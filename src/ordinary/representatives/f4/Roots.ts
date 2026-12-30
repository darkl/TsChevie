import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import {
  reflectionWord,
  wordPermutation,
} from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { Field } from '../Field.js';
import { identity, matrices, type Matrix } from '../Matrix.js';
import { naturalStrings, type NaturalModel } from '../NaturalStrings.js';
import type { OrdinaryF4Root } from '../Types.js';
import { reflection, type Step } from './Factor.js';

let datum: ReturnType<typeof rootdatum> | undefined;
export function f4Datum() {
  return (datum ??= rootdatum('F4'));
}
export function action(word: readonly number[]) {
  return wordPermutation(f4Datum(), word);
}

/** Pin each nonsimple root by precisely the descent used by
 * reflectionWord. Lift the prefix from the outside in. */
export function rootSystem(model: NaturalModel, E: Field) {
  const W = f4Datum(),
    a = matrices(E),
    { root: simple } = naturalStrings(model, E);
  const paths = new Map<number, { node: number; p: Matrix; inverse: Matrix }>();
  const generators = new Map<number, Matrix>();
  function generator(i: number) {
    let v = generators.get(i);
    if (v === undefined) {
      v = reflection(E, i).reduce(
        (g, x) => a.times(g, simple(i, x.parameter, x.sign)),
        identity(26),
      );
      generators.set(i, v);
    }
    return v;
  }
  function root(i: number, t: number = 1, sign: 1 | -1 = 1): Matrix {
    if (i < 4) {
      return simple(i, t, sign);
    }
    let path = paths.get(i);
    if (path === undefined) {
      const w = reflectionWord(W, i),
        k = Math.floor(w.length / 2);
      const p = w.slice(0, k).reduce((g, j) => a.times(g, generator(j)), identity(26));
      path = { node: w[k], p, inverse: a.solve(p).inverse };
      paths.set(i, path);
    }
    return a.times(path.p, a.times(simple(path.node, t, sign), path.inverse));
  }
  function evaluate(word: readonly OrdinaryF4Root[]) {
    return word.reduce((u, x) => a.times(u, root(x.root, x.parameter, x.sign)), identity(26));
  }
  function lift(
    steps: Step[],
    nodes: number[],
    scales: number[] = nodes.map(() => 1),
    isogeny: boolean = false,
  ) {
    return steps.map(({ node, parameter, sign }) => {
      let t = parameter;
      if (node === 0 && isogeny) {
        t = E.pow(t, E.size / 2);
      }
      let c = scales[node];
      if (sign === -1) {
        c = E.inverse(c);
      }
      return { root: nodes[node], parameter: E.mul(c, t), sign };
    });
  }
  return { E, a, root, evaluate, lift };
}

export type Roots = ReturnType<typeof rootSystem>;
/** Read a coordinate of the lowest occupied positive grade. */
export function coordinate(R: Roots, i: number, x: Matrix, sign: 1 | -1 = 1) {
  const { E, root } = R,
    g = root(i, 1, sign);
  for (const [k, r] of g.entries()) {
    if (k === 12 || k === 13) {
      continue;
    }
    for (const [j, v] of r.entries()) {
      if (v === 0 || k === j || k + j === 25 || j === 12 || j === 13) {
        continue;
      }
      return E.mul(x[k][j], E.inverse(v));
    }
  }
  throw new Error('Missing root string');
}

/** Check every entry when the entire operator is a root element. */
export function parameter(R: Roots, i: number, x: Matrix, sign: 1 | -1 = 1) {
  const t = coordinate(R, i, x, sign);
  if (!R.root(i, t, sign).every((s, l) => s.every((z, h) => z === x[l][h]))) {
    throw new Error('Inconsistent transported F4 root');
  }
  return t;
}
