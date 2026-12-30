import type { OrdinaryMark } from '../index.js';
import { identity, direct, table, type Matrix } from './Matrix.js';
import { jordan } from './TypeA.js';
import type { Field } from './Field.js';
import type { Block } from './Reciprocal.js';

type Fixed = Extract<OrdinaryMark, { kind: 'block' }>;

interface Chain {
  readonly size: number;
  readonly cut: 0 | 1 | 2;
}

/** Invert XSP(4,2) in increasing order. A pair of equal entries
 * (epsilon zero) has no singleton. Each proper interval of singletons
 * contributes one generator, represented on its first chain. */
function chains({ partition, epsilonZeroParts = [], componentIndex = 0 }: Fixed) {
  const parts = [...partition].sort((a, b) => a - b);
  const list: Chain[] = [],
    intervals: number[] = [];
  const pad = Number(parts.length % 2 === 0);
  let last = -4;
  if (pad === 1) {
    last = 0;
  }
  for (let i = 0; i < parts.length; ) {
    const size = parts[i];
    let cut: Chain['cut'] = 0;
    if (size % 2 !== 0) {
      cut = 1;
    } else if (epsilonZeroParts.includes(size)) {
      cut = 2;
    }
    if (cut !== 0 && parts[i + 1] !== size) {
      throw new Error('Unpaired characteristic-two Jordan block');
    }
    if (cut !== 2) {
      const x = 2 * (pad + i) + (size + cut) / 2;
      if (x - last >= 4 && x >= 2) {
        intervals.push(list.length);
      }
      last = x + cut;
    }
    list.push({ size, cut });
    i += 1 + Number(cut !== 0);
  }
  if (componentIndex >= 2 ** intervals.length) {
    throw new Error('Inconsistent characteristic-two component');
  }
  const twisted = new Set(
    intervals.filter(
      (_, i) => Math.floor(componentIndex / 2 ** (intervals.length - 1 - i)) % 2 === 1,
    ),
  );
  return { list, twisted };
}

/** The first power basis element of absolute trace one. */
export function nonsplit(b: Field) {
  for (let x = 1; x < b.size; x *= 2) {
    let t = 0;
    for (let k = 1; k < b.size; k *= 2) {
      t = b.add(b.mul(t, t), x);
    }
    if (t === 1) {
      return x;
    }
  }
  throw new Error('No trace-one element');
}

/** Shoji, Generalized Green functions II, (2.5.1)–(2.5.5).
 * The upper-right quadrant follows Pascal recursion from its lower
 * left corner. The two diagonal quadrants vanish. */
function split(d: number) {
  const h = table(d, () => 0);
  for (let i = d / 2 - 1; i >= 0; i--) {
    for (let j = d / 2; j < d; j++) {
      const value = h[i][j - 1] ^ h[i + 1][j - 1];
      h[i][j] = Number(i === d / 2 - 1 && j === d / 2) | value;
      h[j][i] = h[i][j];
    }
  }
  return h;
}

/** For N=J-I, X=1+aN scales the Gram matrix on the right by
 * 1+(a²+a)N²/(1+N). A trace-one parameter gives a Frobenius
 * cocycle with coefficient one at N, the class of J. */
function twist(b: Field, h: Matrix, t: number) {
  return h.map((row) => {
    let sum = 0;
    return row.map((x, j) => {
      if (j >= 2) {
        sum = b.add(sum, row[j - 2]);
      }
      return b.add(x, b.mul(t, sum));
    });
  });
}

/** Shoji §2.7. For a pair, reduce by the first r diagonal vectors
 * in the sum of two (d+r)-spaces. The quotient chains are e_1,...,e_d
 * and e_j+f_j for r<j<=d+r. Only the first summand is twisted. */
export function chain(b: Field, { size: d, cut: r }: Chain, t: number) {
  const h = split(d + r),
    g = twist(b, h, t),
    u = jordan(d);
  // For an invariant quadratic refinement the values on every
  // nonterminal vector are the successive polar pairings. The terminal
  // value selects the Witt sign on a two-dimensional chain.
  const values = g.map((row, i) => row[i + 1] ?? Number(d + r === 2) * t);
  if (r === 0) {
    return { s: identity(d), u, h: g, diagonal: values };
  }
  const gram = table(2 * d, (i, j) => {
    const x = (i % d) + Number(i >= d) * r,
      y = (j % d) + Number(j >= d) * r;
    if (i >= d && j >= d) {
      return b.add(g[x][y], h[x][y]);
    }
    return g[x][y];
  });
  const diagonal = values.slice(0, d);
  for (let i = r; i < d + r; i++) {
    diagonal.push(b.add(values[i], h[i][i + 1] ?? 0));
  }
  return { s: identity(2 * d), u: direct([u, u]), h: gram, diagonal };
}

export function symplecticTwo(b: Field, m: Fixed): Block[] {
  const { list, twisted } = chains(m);
  let t = 0;
  if (twisted.size !== 0) {
    t = nonsplit(b);
  }
  return list.map((item, i) => {
    const { s, u, h } = chain(b, item, Number(twisted.has(i)) * t);
    return { s, u, h };
  });
}
