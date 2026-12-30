import { Rational } from '../../../algebra/Rational.js';
import type { OrdinaryFamily } from '../../index.js';
import { splittingField, type Field } from '../Field.js';
import { identity, matrices, table, type Matrix } from '../Matrix.js';
import type { Group, lift } from './Lift.js';
import type { Module } from './Module.js';
import { borel, lie } from './Lie.js';
import { chains } from './Chains.js';
import { primitive, type Position } from './Primitive.js';
import { wallTriple } from './Wall.js';

/** One rational section per similitude. Keep only the last two
 * systems, independently of the number of fields visited. */
const cache = new Map<string, ReturnType<typeof chains>>();
export function sectionChains(m: Module, b: Field, E: Field, S: Matrix, U: Matrix) {
  const key = JSON.stringify([b.size, S, U]);
  let c = cache.get(key);
  if (c === undefined) {
    c = chains(b, E, borel(m, b, S, U), U);
    if (cache.size >= 2) {
      cache.delete(cache.keys().next().value!);
    }
    cache.set(key, c);
  }
  return c;
}

export function orderFour(m: Module, g: Group, f: OrdinaryFamily) {
  if (
    g.kind !== 'e7' ||
    g.characteristic === 2 ||
    f.domain.kind !== 'exceptional-centre' ||
    !['A1+A3+A3', 'A3+A3', 'A7'].includes(f.domain.centralizerType)
  ) {
    return undefined;
  }
  const col = f.marks.find((t) => t.kind === 'e7-column');
  const derived = g.isogeny === 'simple' || g.isogeny === 'simply-connected';
  if (col === undefined) {
    return undefined;
  }
  let position: Position | undefined;
  if (f.domain.centralizerType !== 'A1+A3+A3') {
    if (!derived || col.reference.halfSpin === undefined) {
      return undefined;
    }
    position = col.reference.halfSpin;
  }
  let exponent = col.reference.coxeter,
    relative = col.reference.tripleComparison;
  const omitA1 = exponent === undefined;
  if (omitA1) {
    const k = col.reference.quadratic;
    if (!derived || k === undefined || col.reference.halfSpin === undefined) {
      return undefined;
    }
    // At indices 0 and 1 the first lift has positive primitive
    // sign. Deleting the A1 changes only its Green multiplier.
    exponent = ([0, 1] as const)[Number(k < 0)];
    relative = ([k, -k] as const)[Number(g.qMod12 % 4 === 3)] as 1 | -1;
  }
  if (exponent === undefined) {
    throw new Error('Missing Coxeter exponent');
  }
  const sets: number[][] = [];
  if (derived) {
    let nodes = f.domain.embedding!.roots;
    if (position !== undefined) {
      // Use the complete order-four frame, including the deleted α₂.
      nodes = [0, 1, 2, 4, 5, 6, 60];
    }
    for (const I of col.reference.triples) {
      sets.push(I.map((i) => nodes[i]));
    }
    if (omitA1) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          for (let k = j + 1; k < nodes.length; k++) {
            const v = [nodes[i], nodes[j], nodes[k]];
            if (
              m.weights.some((w) =>
                v.every((r) => m.datum.roots[r].reduce((s, x, h) => s + x * w[h], 0) === 1),
              )
            ) {
              sets.push(v);
            }
          }
        }
      }
    }
    if (sets.length !== 2) {
      throw new Error('Missing Coxeter triples');
    }
  }
  return {
    exponent,
    omitA1,
    sets,
    position,
    regular: position === 'both' && f.label.startsWith('8'),
    // In the same finite orbit the nonlifting projection has the
    // opposite local sign. On A7 the lifting position is primary.
    want: (1 - 2 * col.lift) * (1 - 2 * Number(position === 'nonlifting')),
    relative,
  };
}

type System = ReturnType<typeof chains>;

/** Lift a central element to SL4 × SL4 × SL2 by its action on
 * the four highest lines. The kernel of this isogeny does not
 * change the Lang class. */
function liftCentre(E: Field, c: System, values: number[]) {
  const { paths, highest } = c;
  for (let code = 0; code < 32; code++) {
    let k = code;
    const exponents = paths.map((path) => {
      const n = path.length + 1;
      const z = k % n;
      k = Math.floor(k / n);
      return z;
    });
    if (
      highest.every(({ weight }, i) => {
        const value = paths.reduce((s, path, r) => {
          const h = path.reduce((t, j, a) => t + weight[j] * (a + 1), 0);
          return s + h * exponents[r] * (4 / (path.length + 1));
        }, 0);
        return E.at(new Rational(value, 4)) === values[i];
      })
    ) {
      return exponents;
    }
  }
  throw new Error('No central lift in the order-four packet');
}

/** For a path of length n−1 take the trace-zero logarithmic
 * coordinates (a/n,...,a/n,a/n−a). Only the last simple
 * coordinate is nonzero. Unwind qτ−1 on its orbit. */
function coefficients(E: Field, q: number, c: System, digits: number[]) {
  const d = Array<number>(7).fill(0);
  for (const [i, path] of c.paths.entries()) {
    d[path.at(-1)!] = digits[i];
  }
  return c.image.map((_, i) => {
    let h = i,
      z = 0n,
      power = 1n;
    do {
      z += power * BigInt(d[h]);
      power *= BigInt(q);
      h = c.image.indexOf(h);
    } while (h !== i);
    return E.at(new Rational(z, power - 1n));
  });
}

/** The simple operators are normalized by the projection of
 * the Steinberg section itself. Frobenius orbits of these
 * operators consist of commuting roots. */
function multiply(E: Field, q: number, c: System, p: number[], nodes: number[]) {
  const a = matrices(E),
    n = 56;
  let M = identity(n);
  const done = new Set<number>();
  for (const i of nodes) {
    if (done.has(i)) {
      continue;
    }
    for (const j of new Set([i, c.image[i]])) {
      if (!nodes.includes(j)) {
        throw new Error('Unstable Coxeter projection');
      }
      done.add(j);
      const { X } = c.simple[j];
      M = a.times(
        M,
        table(n, (k, l) => E.add(Number(k === l), E.mul(p[j], X[k][l]))),
      );
    }
  }
  if (M.some((r) => r.some((v) => v >= q))) {
    throw new Error('Nonrational Coxeter descent');
  }
  return M;
}

/** The scaled Steinberg section meets the rational Coxeter cell.
 * The requested point is the Lang twist by the indicated power
 * of its semisimple part. See e7-odd/exceptional.tex. */
export function coxeter(
  m: Module,
  b: Field,
  t: ReturnType<typeof lift>,
  S: Matrix,
  U: Matrix,
  mark: NonNullable<ReturnType<typeof orderFour>>,
  turn?: Rational,
) {
  const q = b.size,
    E = splittingField(b, 2);
  const c = sectionChains(m, b, E, S, U);
  const scalar = E.at(t.scalar);
  const values = c.highest.map(({ v }) => {
    const i = v.findIndex((x) => x !== 0);
    const w = lie(E).product(S, v);
    const h = E.mul(w[i], E.inverse(v[i]));
    if (w.some((x, j) => x !== E.mul(v[j], h))) {
      throw new Error('Noncentral highest line');
    }
    return h;
  });
  const centre = liftCentre(
    E,
    c,
    values.map((x) => E.mul(x, E.inverse(scalar))),
  );
  let translation = 0;
  let digits = centre.map((x) => x * mark.exponent);
  let p = coefficients(E, q, c, digits);
  let signs;
  if (mark.sets.length !== 0) {
    const one = c.paths.find((path) => path.length === 1)![0];
    // The extrema of each active triple lie in the Λ² ⊗ 2
    // summand. The two summands have opposite scalar eigenvalues.
    const triples = mark.sets.map((set) => {
      const i = m.weights.findIndex((w) =>
        set.every((r) => m.datum.roots[r].reduce((s, x, j) => s + x * w[j], 0) === 1),
      );
      const j = values.indexOf(E.at(t.turns[i]));
      const path = c.paths.find((r) => r.length === 3 && c.highest[j].weight[r[1]] === 1);
      if (path === undefined) {
        throw new Error('Cannot place the inducing triple');
      }
      return [one, path[0], path[2]];
    });
    function read() {
      return triples.map((v) => wallTriple(m, b, multiply(E, q, c, p, v)));
    }
    signs = read();
    if (signs[0] !== mark.want) {
      translation = 1;
      const central = liftCentre(
        E,
        c,
        values.map(() => E.neg(1)),
      );
      digits = digits.map((v, i) => v + central[i]);
      p = coefficients(E, q, c, digits);
      signs = read();
    }
    if (signs[0] !== mark.want || signs[0] * signs[1] !== mark.relative) {
      throw new Error('Incompatible Coxeter orientation');
    }
  }
  const unipotent = multiply(
    E,
    q,
    c,
    p,
    c.paths.filter((path) => !mark.omitA1 || path.length > 1).flat(),
  );
  let moved;
  if (mark.position !== undefined) {
    if (turn === undefined) {
      throw new Error('Missing primitive line coordinate');
    }
    moved = primitive(m, b, S, unipotent, c, turn, mark.position, mark.regular);
  }
  return {
    semisimple: moved?.semisimple ?? S,
    unipotent: moved?.unipotent ?? unipotent,
    chart: {
      ...(moved !== undefined && { primitive: moved.chart }),
      exponent: mark.exponent,
      ...(mark.omitA1 && { omitA1: true }),
      translation,
      centre,
      parameters: p,
      field: E.data,
      paths: c.paths.map((r) => r.slice()),
      image: c.image.slice(),
      ...(signs !== undefined && { signs }),
    },
  };
}
