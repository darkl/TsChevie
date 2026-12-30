import type { OrdinaryFamily, OrdinaryOddE7Group } from '../../index.js';
import { oddE7Green } from '../../../unipotent/class-functions/irreducible/e7/odd/Green.js';
import { pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Field } from '../Field.js';
import type { Matrix } from '../Matrix.js';
import type { Module } from './Module.js';
import type { Group } from './Lift.js';
import { halfVector } from './HalfVector.js';
import { oddVector } from './OddVector.js';
import { vectorWord } from './Orthogonal.js';
import { localWord } from './Unipotent.js';

// Cache only certified comparisons on the same coefficient field and
// actual matrix. Two diagonal lifts and all scalar translates use it.
const comparisons = new Map<string, 1 | -1>();

/** A rank-one faithful IC system is constant on each ordinary
 * component packet here. Its two rational structures have traces
 * +1 and -1. If the matrix is prime-defined and [Fq:Fp] is even,
 * restriction of Frobenius squares that trace, selecting the first
 * lift. See the reference rows in e7/odd/Green.ts and the guide. */
function primeFieldLift(b: Field, name: string, u: Matrix) {
  if (!/^E7\(a[1-5]\)$/.test(name)) {
    return false;
  }
  const p = b.data.characteristic;
  let r = b.size,
    degree = 0;
  while (r > 1) {
    r /= p;
    degree++;
  }
  return degree % 2 === 0 && u.every((row) => row.every((x) => x < p));
}

/** Compare with induction of the regular (3A₁)″ local system.
 * Each regular projection has a unique fixed Borel over it.
 * Walk one gallery per fixed chamber, keeping only its path and
 * the two running counts. See papers/exceptional/e7-odd/green.tex. */
function orientation(
  m: Module,
  b: Field,
  g: OrdinaryOddE7Group,
  label: string,
  u: Matrix,
  limit: number,
) {
  const q = b.size,
    { mul, add, neg } = b;
  const n = u.length;
  const { roots, N, generators } = m.datum;
  const simple = m.pairs.map(([{ high, low }]) => high * n + low);
  function seed(a: Float64Array) {
    const c = mul(mul(a[simple[1]], a[simple[4]]), a[simple[6]]);
    if (c === 0) {
      return 0;
    }
    if (b.pow(c, (q - 1) / 2) === 1) {
      return 1;
    }
    return -1;
  }
  const start = Float64Array.from(u.flat());
  const name = label.split(':')[0];
  // The inducing class uses the three pinned factors themselves.
  // A regular E₇ element has just the base Borel.
  if (name === "3A1''" || name === 'E7') {
    const c = seed(start);
    if (c === 0) {
      throw new Error('Missing regular triple');
    }
    return c;
  }
  if (primeFieldLift(b, name, u)) {
    return 1;
  }
  const table = oddE7Green(g),
    j = table.marks.findIndex((t) => t.label === label);
  const principal = table.torusOrders.findIndex((p) => p.evaluate(2).toBigInt() === 1n);
  const count = table.green[principal][j].evaluate(q).toBigInt();
  if (count > BigInt(limit)) {
    throw new RangeError(
      'E7 diagonal comparison requires ' + count + ' fixed Borels (maxFixedBorels=' + limit + ')',
    );
  }
  const key = JSON.stringify([q, label, u]);
  const checked = comparisons.get(key);
  if (checked !== undefined) {
    return checked;
  }
  const target = table.triples[0][j].evaluate(q).toBigInt();
  if (target === 0n) {
    throw new RangeError('The split inducing triple does not distinguish this lift');
  }
  // The representative lies in the positive unipotent group.
  // Through a panel of type i the other chambers are x_i(t)n_i B.
  const path = [start],
    positions = [Uint8Array.from(roots.map((_, i) => i))];
  const square = new Map<number, number>();
  let total = 0,
    signed = 0;
  function move(x: Float64Array, y: Float64Array, i: number, t: number) {
    y.set(x);
    for (const { high, low } of m.pairs[i]) {
      const l = n * low,
        h = n * high;
      for (let k = 0; k < n; k++) {
        const c = x[l + k];
        y[h + k] = c;
        y[l + k] = add(neg(x[h + k]), mul(t, c));
      }
    }
    for (const { high, low } of m.pairs[i]) {
      for (let k = 0; k < n * n; k += n) {
        const c = y[k + high];
        y[k + high] = add(mul(c, t), y[k + low]);
        y[k + low] = neg(c);
      }
    }
  }
  function visit(depth: number) {
    const w = positions[depth],
      x = path[depth];
    total++;
    if (total > limit) {
      throw new Error('Inconsistent Borel count');
    }
    const a = mul(mul(x[simple[1]], x[simple[4]]), x[simple[6]]);
    let c = square.get(a);
    if (c === undefined) {
      c = seed(x);
      square.set(a, c);
    }
    signed += c;
    for (let i = 0; i < m.rank; i++) {
      if (w[i] >= N || x[simple[i]] !== 0) {
        continue;
      }
      // Require i to be the first right descent of w s_i.
      const s = generators[i];
      let first = true;
      for (let k = 0; k < i; k++) {
        if (w[s[k]] >= N) {
          first = false;
          break;
        }
      }
      if (!first) {
        continue;
      }
      const next = (positions[depth + 1] ??= new Uint8Array(w.length));
      for (let k = 0; k < w.length; k++) {
        next[k] = w[s[k]];
      }
      const y = (path[depth + 1] ??= new Float64Array(x.length));
      for (let t = 0; t < q; t++) {
        move(x, y, i, t);
        visit(depth + 1);
      }
    }
  }
  visit(0);
  if (BigInt(total) !== count || (BigInt(signed) !== target && -BigInt(signed) !== target)) {
    throw new Error('Wrong ordinary or signed Green value on ' + label);
  }
  const sign = ([1, -1] as const)[Number(BigInt(signed) !== target)];
  if (comparisons.size === 8) {
    comparisons.delete(comparisons.keys().next().value!);
  }
  comparisons.set(key, sign);
  return sign;
}

/** In a proper split Levi, specialize signed induction at one by
 * fixing the central torus. Only the standard triple contributes.
 * For D₅A₁ and D₆ the number of contributing flags above a Levi
 * flag is 24. See docs/ordinary-selection.md for the congruence. */
function leviOrigin(m: Module, b: Field, name: string) {
  const vector = new Map([
    ['D4(a1)+A1:0', '5311(11)'],
    ['D4(a1)+A1:1', '5311(2)'],
    ['D5(a1)+A1:0', '73'],
  ]).get(name);
  const spin = new Map([
    ['D6(a1):0', '93'],
    ['D6(a2):0', '75'],
  ]).get(name);
  let U: Matrix,
    nodes: number[],
    sign = 1;
  if (vector !== undefined) {
    nodes = [1, 4, 3, 2, 0];
    U = oddVector(b, b.size, [0, 1, 2, 3, 4], 1, vector).vector;
    if (b.pow(b.neg(2), (b.size - 1) / 2) !== 1) {
      sign = -1;
    }
  } else if (spin !== undefined) {
    nodes = [1, 2, 3, 4, 5, 6];
    U = halfVector(b, spin, 0).vector;
  } else {
    return undefined;
  }
  const { X, word, apply } = vectorWord(
    m,
    b,
    nodes,
    nodes.map(() => 1),
    U,
  );
  if (vector !== undefined) {
    apply(6, 1);
  }
  return { matrix: X, sign, word, translation: 0, descent: undefined, rotation: undefined };
}

/** Apply the nontrivial diagonal automorphism exactly when the
 * measured and requested signs differ. Weight differences lie in
 * the root lattice, so evaluating α₂ at a generator uses no square
 * root, even on the simply connected module. */
export function diagonal(
  m: Module,
  g: Group,
  f: OrdinaryFamily,
  b: Field,
  q: number,
  limit: number,
) {
  if (
    g.kind !== 'e7' ||
    g.characteristic !== 0 ||
    (g.isogeny !== 'simple' && g.isogeny !== 'simply-connected') ||
    f.domain.kind !== 'exceptional-centre' ||
    f.domain.centralizerType !== 'E7'
  ) {
    return undefined;
  }
  const col = f.marks.find((t) => t.kind === 'e7-column');
  if (col?.reference.split !== true) {
    return undefined;
  }
  const origin = leviOrigin(m, b, f.label);
  const v = origin ?? localWord(m, { ...g, isogeny: 'adjoint' }, f, b, q);
  if (v === undefined || v.rotation !== undefined) {
    return undefined;
  }
  let sign = origin?.sign;
  if (sign === undefined) {
    const simple = new Set(v.word.map((x) => x.root));
    // A regular Levi word is its own signed reference. All
    // nonzero projections to a fixed triple give the same sign.
    if (
      simple.size === v.word.length &&
      v.word.every((x) => x.root < 7 && x.parameter === 1) &&
      [1, 4, 6].every((i) => simple.has(i))
    ) {
      sign = 1;
    } else {
      sign = orientation(m, b, g, f.label, v.matrix, limit);
    }
  }
  if (sign === 1 - 2 * col.lift) {
    return v;
  }
  return { ...v, matrix: translate(m, b, v.matrix), translation: 1 };
}

/** Apply the rational adjoint diagonal with nonsquare value at α₂. */
export function translate(m: Module, b: Field, u: Matrix) {
  const origin = m.weights[0];
  const d = m.weights.map((w) =>
    pairing(
      w.map((x, i) => x - origin[i]),
      m.dual[1],
    ).toBigInt(),
  );
  const values = d.map((k) => b.pow(b.generator, k)),
    inverse = values.map(b.inverse);
  const matrix = u.map((row, i) => row.map((x, j) => b.mul(x, b.mul(values[i], inverse[j]))));
  return matrix;
}
