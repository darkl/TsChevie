import type { Field } from './Field.js';
import { identity, matrices } from './Matrix.js';
import { nonsplit } from './Two.js';
import type { OrdinaryMatrixRepresentative } from './Types.js';

type Root = NonNullable<OrdinaryMatrixRepresentative['triality']>['word'][number];
type Word = readonly Root[];

/** The fixed node is e2-e3. In increasing node order the three arms
 * are e3+e4, e3-e4, e1-e2. Their parameters are conjugate under the
 * inverse action on the cocharacter columns. */
export function trialityRoots(b: Field, E: Field, phi: readonly number[]) {
  const central = phi.findIndex((i, j) => i === j);
  const arms = phi.map((_, i) => i).filter((i) => i !== central);
  const positions = [
    [2, 4],
    [2, 3],
    [0, 1],
  ];
  function root(node: number, parameter: number, negative: boolean = false): Root {
    return { node, parameter, negative };
  }
  function weyl(i: number) {
    return [root(i, 1), root(i, b.neg(1), true), root(i, 1)];
  }
  const s = arms.flatMap(weyl),
    r = weyl(central);
  function conjugate(w: Word, x: Word) {
    const inverse = [...w].reverse().map((t) => ({ ...t, parameter: E.neg(t.parameter) }));
    return [...w, ...x, ...inverse];
  }
  function A(t: number) {
    const i = arms[0],
      u = E.pow(t, b.size);
    return [root(i, t), root(phi[i], E.pow(u, b.size)), root(phi[phi[i]], u)];
  }
  const B = [root(central, 1)];
  function C(t: number) {
    return conjugate(r, A(t));
  }
  function D(t: number) {
    return conjugate([...s, ...r], A(t));
  }
  const short = A(1);
  function word(family: number, index: number): Word {
    if (family === 1) {
      if (index === 1) {
        return B;
      }
      if (index === 2) {
        return short;
      }
      if (index === 3 || index === 4) {
        if (b.data.characteristic !== 2) {
          let parameter = 1;
          if (index === 4) {
            parameter = b.generator;
          }
          return [...B, ...D(parameter)];
        }
        // On ker N modulo its singular radical the residual plane has
        // Arf invariant t. Normalize its split origin at t=0.
        let t = 0;
        if (index === 4) {
          t = nonsplit(b);
        }
        const w = [...short];
        if (t !== 1) {
          w.push(...C(b.add(1, t)));
        }
        if (t !== 0) {
          w.push(...D(t));
        }
        return w;
      }
      if (index === 5) {
        const z = E.pow(E.generator, (E.size - 1) / (b.size ** 3 - 1));
        return [...short, ...C(z)];
      }
      if (index === 6) {
        return [...short, ...B];
      }
      if (index === 7) {
        return [...short, ...B, ...C(nonsplit(b))];
      }
    }
    if (family === 2) {
      // D(t) is x_(2α+β)(-t) in the published pinning.
      if (index === 1) {
        return B;
      }
      if (index === 2) {
        return D(1);
      }
      if (index === 3) {
        return [...B, ...D(1)];
      }
      if (index === 4) {
        return [...B, ...D(b.generator)];
      }
    }
    if (index === 0) {
      return [];
    }
    if (family === 3) {
      return short;
    }
    if (family === 4 && index === 2) {
      return [...B, ...conjugate(s, B)];
    }
    if (family === 4 || family === 5) {
      return B;
    }
    throw new RangeError('Unsupported triality local mark');
  }
  function evaluate(list: Word) {
    let u = identity(8);
    for (const { node, parameter, negative } of list) {
      let pair = [1, 2];
      if (node !== central) {
        pair = positions[arms.indexOf(node)];
      }
      let [i, j] = pair;
      if (negative) {
        [i, j] = [j, i];
      }
      const x = identity(8);
      x[i][j] = parameter;
      x[7 - j][7 - i] = E.neg(parameter);
      u = matrices(E).times(u, x);
    }
    return u;
  }
  /** The arms commute. Keeping them adjacent makes the section
   * equivariant for the pinned diagram rotation. */
  function section(parameters: readonly number[]) {
    return evaluate([...arms, central].flatMap((i) => [root(i, parameters[i]), ...weyl(i)]));
  }
  return { word, evaluate, central, arms, section };
}
