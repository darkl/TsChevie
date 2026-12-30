import { reflectionWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { OrdinaryFamily } from '../../index.js';
import type { Fields } from '../Field.js';
import type { NaturalModel } from '../NaturalStrings.js';
import { descent } from './Descent.js';
import { triple } from './Linear.js';
import { positive } from './Pair.js';
import { pencil } from './Pencil.js';
import { coordinate, f4Datum, type Roots } from './Roots.js';

/** A rank-one string in the weight-two piece. Under the adjoint
 * action of the short root its long ends are the diagonal entries
 * of a symmetric matrix. Read their relative pinning at (1,1)^2. */
function binary(R: Roots, i: number, k: number, l: number, s: number) {
  const { root, a, E } = R;
  const c = coordinate(R, k, a.conjugate(root(l), root(i)));
  if (c === 0) {
    throw new Error('Missing quadratic coefficient');
  }
  return [positive(i), positive(k, E.mul(c, s))];
}

function odd(R: Roots, label: string, twist: boolean) {
  const { E } = R,
    v = E.generator;
  const word = (...indices: number[]) => indices.map((i) => positive(i));
  switch (label) {
    case '~A1':
      if (twist) {
        return binary(R, 15, 23, 7, E.neg(v));
      }
      return word(20);
    case 'B2':
      if (twist) {
        return [...binary(R, 0, 13, 5, E.neg(v)), positive(15)];
      }
      return word(7, 15);
    case 'C3(a1)':
      if (twist) {
        return [...binary(R, 8, 15, 3, E.neg(v)), positive(7)];
      }
      return word(12, 7, 11);
    case 'F4(a1)':
      if (twist) {
        return [positive(0), ...binary(R, 1, 8, 2, E.neg(v)), positive(6)];
      }
      return word(0, 1, 5, 6);
    case 'F4(a2)':
      if (twist) {
        return [...binary(R, 1, 8, 2, v), positive(7), positive(3)];
      }
      return word(4, 8, 3, 6);
  }
  return undefined;
}

/** Connected classes at two. Dual short and long words are
 * separated using the exceptional isogeny. In particular, adding
 * root 15 to 0,1,3 specializes to A2+~A1 by the Levi cocharacter. */
function even(label: string) {
  switch (label) {
    case '~A1':
      return [1, 23];
    case 'A1+~A1':
      return [0, 3];
    case 'A2+~A1':
      return [0, 1, 3];
    case '(~A2+A1)2':
      return [0, 2, 3];
    case '~A2+A1':
      return [0, 1, 3, 7];
    case 'B2':
      return [0, 1, 3, 15];
    case 'C3(a1)2':
      return [1, 2, 15];
    case 'C3(a1)':
      return [0, 1, 3, 13];
  }
  return undefined;
}

export function unipotentChart(model: NaturalModel, tower: Fields, f: OrdinaryFamily) {
  if (f.domain.kind !== 'smith' || f.domain.centralizerType !== 'F4') {
    return undefined;
  }
  const label = f.label.split('_(')[0],
    twist = f.label.endsWith('_(2)'),
    b = tower.base;
  if (label === 'A2' || (label === '~A2' && b.data.characteristic === 2)) {
    let [i, j, k, l, m] = [0, 22, 23, 8, 9];
    if (label === '~A2') {
      [i, j, k, l, m] = [3, 18, 20, 5, 10];
    }
    const W = f4Datum(),
      w: number[] = [];
    if (twist) {
      w.push(...reflectionWord(W, l), ...reflectionWord(W, m));
    }
    const d = descent(model, tower, w);
    return d.finish(triple(d, b.size, i, j, k, '3', 0));
  }
  const d = descent(model, tower, []);
  if (label === 'F4(a3)') {
    return d.finish(pencil(d.R, tower, f.label));
  }
  if (b.data.characteristic === 2) {
    const nodes = even(label);
    if (nodes !== undefined) {
      return d.finish(nodes.map((i) => positive(i)));
    }
  } else {
    const u = odd(d.R, label, twist);
    if (u !== undefined) {
      return d.finish(u);
    }
  }
  return undefined;
}
