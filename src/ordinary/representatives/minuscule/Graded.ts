import type { Group } from './Lift.js';
import type { Module } from './Module.js';
import type { Field } from '../Field.js';
import { fields } from '../Field.js';
import { matrices } from '../Matrix.js';
import { action, arrows, type Factor } from './Roots.js';
import { coordinate, rootAt, pencil } from './Packet.js';

/** Coordinates of the weight-two part for the weighted Dynkin
 * diagrams 200202 and 222022. Calibrate each tensor slot on the
 * orbit of a lowest weight vector under its orthogonal A1 factors. */
export function graded(m: Module, b: Field, q: number, g: Group, name: string) {
  const twisted = g.kind === 'e6' && g.form === 'twisted';
  const X = action(m, b),
    a = matrices(b);
  const word: Factor[] = [];
  function block(base: number[], axes: number[], values: number[]) {
    const x = X.word(axes.map((root) => ({ root, parameter: 1 })));
    const y = X.word([{ root: rootAt(m, base), parameter: 1 }]);
    const v = a.conjugate(x, y);
    const seen = new Set<number>();
    for (const [i, t] of values.entries()) {
      if (t === 0 || seen.has(i)) {
        continue;
      }
      const nodes = [...base, ...axes.filter((_, j) => (i & (2 ** j)) !== 0)];
      const root = rootAt(m, nodes);
      const sign = coordinate(m, b, root, v);
      if (sign === 0) {
        throw new Error('Missing elementary tensor');
      }
      word.push({ root, parameter: b.mul(t, sign) });
      if (m.rank === 6 && axes.length === 3) {
        const j = (i & 1) + ((i & 2) << 1) + ((i & 4) >> 1);
        if (j !== i) {
          const other = rootAt(
            m,
            nodes.map((k) => m.graph[k]),
          );
          word.push({ root: other, parameter: b.mul(t, coordinate(m, b, other, v)) });
          seen.add(j);
        }
      }
    }
  }
  if (name.startsWith('E6(a3):')) {
    const E = fields(q, true).base;
    const u = E.generator;
    const tensor = Array.from({ length: 8 }, (_, k) => {
      if (name.endsWith('+')) {
        return Number(k === 0 || k === 7);
      }
      const y = E.pow(u, (k & 1) + ((k >> 1) & 1) + (k >> 2));
      return E.add(y, E.pow(y, q));
    });
    // Two distinct rank-one summands of the cube, and an
    // unaligned vector in each of the outside standard modules.
    block([3], [1, 2, 4], tensor);
    block([0], [2], [1, 1]);
    block([5], [4], [1, 1]);
  } else if (['D5(a1)', 'E6(a1)', 'A4+A1'].includes(name)) {
    // Distinct lines in the standard module at node four.
    let z = 1,
      w = b.neg(1);
    if (twisted) {
      z = b.generator;
      if (b.data.characteristic === 2) {
        z = b.mul(z, b.inverse(b.add(z, b.pow(z, q))));
      } else {
        z = b.add(z, b.neg(b.pow(z, q)));
      }
      w = b.pow(z, q);
    } else if (b.data.characteristic === 2) {
      z = 0;
    }
    if (name === 'E6(a1)') {
      block([0], [], [1]);
      block([5], [], [1]);
      block([2], [3], [1, z]);
      block([4], [3], [1, w]);
    } else {
      block([0, 2], [3], [1, z]);
      block([5, 4], [3], [1, w]);
    }
    if (name === 'A4+A1') {
      block([1, 2, 3], [], [1]);
      block([1, 4, 3], [], [1]);
    } else {
      block([1], [3], [0, 1]);
    }
    if (name !== 'E6(a1)') {
      block([2, 3, 4], [], [1]);
    }
  } else if (name === 'A3+A1' && twisted) {
    for (const root of [2, 4, 3, rootAt(m, [0, 2, 3, 4, 5])]) {
      word.push({ root, parameter: 1 });
    }
  } else if (name === 'A2+2A1' && twisted) {
    for (const root of [3, 1, 0, 5]) {
      word.push({ root, parameter: 1 });
    }
  } else if (name === 'D5' && twisted) {
    for (const nodes of [[1], [3], [0, 2], [4, 5], [2, 3, 4]]) {
      block(nodes, [], [1]);
    }
  } else {
    return undefined;
  }
  if (twisted) {
    const paired: Factor[] = [];
    for (const factor of word) {
      const r = factor.root,
        other = m.graph.map((i) => m.datum.roots[r][i]).join();
      const s = m.datum.roots.findIndex((w) => w.join() === other);
      if (r > s) {
        continue;
      }
      paired.push(factor);
      if (r === s) {
        continue;
      }
      const { high, low, sign } = arrows(m)[r][0];
      const reflected = arrows(m)[s].find(
        (edge) => edge.high === m.opposite[low] && edge.low === m.opposite[high],
      )!;

      const scale = -m.signs[high] * m.signs[low] * sign * reflected.sign;
      const t = b.pow(factor.parameter, q);
      paired.push({ root: s, parameter: [b.neg(t), t][Number(scale === 1)] });
    }
    return paired;
  }
  return word;
}

/** The E₇(a₄) grading in odd characteristic. The tensor identifies
 * the dual three-space with symmetric two-by-two matrices. Contract
 * with the covector at node seven to obtain diag(1,-d). Its pair of
 * isotropic lines is split precisely when d is square. The extra
 * vector at node one is away from both lines. */
function conic(m: Module, b: Field, offset: number) {
  const X = action(m, b),
    a = matrices(b);
  const x = (nodes: number[]) => X.word(nodes.map((root) => ({ root, parameter: 1 })));
  const tensor = a.conjugate(x([1, 2, 5, 4]), x([3]));
  const dual = a.conjugate(x([4, 5]), x([6]));
  const word: Factor[] = [{ root: 0, parameter: 1 }];
  function append(nodes: number[], t: number, calibration: ReturnType<typeof x>) {
    const root = rootAt(m, nodes);
    const c = coordinate(m, b, root, calibration);
    if (c === 0) {
      throw new Error('Missing symmetric tensor entry');
    }
    word.push({ root, parameter: b.mul(c, t) });
  }
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      append([3, ...[1].slice(0, i), ...[2].slice(0, j), ...[4, 5].slice(0, i + j)], 1, tensor);
    }
  }
  append([6, 5, 4], 1, dual);
  append([6], b.neg([1, b.generator][offset]), dual);
  return word;
}

/** The E₇(a₃) grading adds a simple line at node seven to the
 * E₆(a₃) cube. E₇(a₅) adds a covector to the D₄(a₁) pencil.
 * It must be nonzero on every singular direction. In the trace
 * models a single nonzero rational coordinate on a field factor
 * is nonzero at each of its embeddings, in reversed basis order. */
export function seventh(m: Module, b: Field, q: number, g: Group, label: string) {
  const [name, mark] = label.split(':');
  let offset = Number(mark);
  if (g.characteristic === 2) {
    offset = ['1', '(12)', '(123)'].indexOf(mark);
  }
  if (name === 'E7(a4)') {
    return conic(m, b, offset);
  }
  if (name === 'E7(a5)' || name === 'D6(a2)+A1') {
    const cycle = ['111', '21', '3'][offset];
    const word = pencil(m, q, cycle).word;
    for (let i = 0; i < cycle.length; i++) {
      word.push({ root: rootAt(m, [6, 5, 4].slice(0, i + 1)), parameter: 1 });
    }
    return word;
  }
  const extra = name === 'E7(a3)' || name === 'D6+A1';
  if (extra || name === 'E6(a3)' || name === "(A5+A1)'") {
    const word = graded(m, b, q, g, ['E6(a3):+', 'E6(a3):-'][offset])!;
    if (extra) {
      word.push({ root: 6, parameter: 1 });
    }
    return word;
  }
  return undefined;
}
