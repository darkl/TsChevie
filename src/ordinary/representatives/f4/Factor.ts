import type { Field } from '../Field.js';
import { equal, identity, matrices, type Matrix } from '../Matrix.js';

export interface Step {
  readonly node: number;
  readonly parameter: number;
  readonly sign: 1 | -1;
}

export function reflection(b: Field, node: number, t: number = 1): Step[] {
  return [
    { node, parameter: t, sign: 1 },
    { node, parameter: b.neg(b.inverse(t)), sign: -1 },
    { node, parameter: t, sign: 1 },
  ];
}

function reverse(b: Field, word: Step[]) {
  return word
    .slice()
    .reverse()
    .map((x) => ({ ...x, parameter: b.neg(x.parameter) }));
}

/** Pin the last simple root at node zero. The short root of B
 * acts through Sym², hence the factor two on the opposite root. */
export function classical(b: Field, r: number, sp: boolean) {
  const a = matrices(b),
    n = 2 * r + Number(!sp);
  const { neg, mul, inverse } = b;
  function element({ node, parameter: t, sign }: Step) {
    const u = identity(n);
    if (node !== 0) {
      const i = r - 1 - node;
      u[i][i + 1] = t;
      u[n - 2 - i][n - 1 - i] = neg(t);
    } else if (sp) {
      u[r - 1][r] = t;
    } else {
      if (sign === -1) {
        t = mul(t, 2);
      }
      u[r - 1][r] = t;
      u[r][r + 1] = neg(t);
      u[r - 1][r + 1] = neg(mul(mul(t, t), inverse(2)));
    }
    if (sign === -1) {
      return a.star(u);
    }
    return u;
  }
  function evaluate(word: Step[]) {
    return word.reduce((g, x) => a.times(g, element(x)), identity(n));
  }
  // Read one linear coefficient per positive root in the upper
  // half before the antidiagonal (including it for type C).
  const pivots: { i: number; j: number; c: number; word: (t: number) => Step[] }[] = [];
  const seen = new Set<number>();
  const queue = Array.from({ length: r }, (_, node) => ({ node, path: [] as Step[] }));
  for (const { node, path } of queue) {
    const back = reverse(b, path);
    function word(t: number): Step[] {
      return [...path, { node, parameter: t, sign: 1 }, ...back];
    }
    const g = evaluate(word(1));
    for (let i = 0; i < r; i++) {
      const j = g[i].findIndex((x, j) => x !== 0 && j > i && j < n - i - Number(!sp));
      if (j < 0 || seen.has(i * n + j)) {
        continue;
      }
      seen.add(i * n + j);
      pivots.push({ i, j, c: g[i][j], word });
      for (let k = 0; k < r; k++) {
        queue.push({ node, path: [...reflection(b, k), ...path] });
      }
    }
  }
  if (pivots.length !== r * r) {
    throw new Error('Incomplete classical positive system');
  }
  pivots.sort((u, v) => u.j - u.i - (v.j - v.i));

  /** Eliminate a unipotent by increasing root height. An arbitrary
   * symplectic element additionally needs the opposite cell and torus. */
  function factor(input: Matrix) {
    let g = input;
    const result: Step[] = [];
    function peel(word: Step[]) {
      g = a.times(evaluate(reverse(b, word)), g);
      result.push(...word);
    }
    if (sp) {
      for (let i = 0; i < r; i++) {
        if (g[i][i] === 0) {
          const j = g.findIndex((row, j) => j > i && row[i] !== 0);
          // The simple reflections act by adjacent swaps on
          // e_1,...,e_r,-e_r,...,-e_1 and on opposite weights.
          for (let k = j - 1; k >= i; k--) {
            peel(reflection(b, Math.abs(k + 1 - r)));
          }
        }
        for (const v of pivots) {
          if (v.i !== i || g[v.j][i] === 0) {
            continue;
          }
          // Transpose on Sp sends each positive simple to its opposite.
          const t = mul(g[v.j][i], inverse(mul(v.c, g[i][i])));
          peel(
            v
              .word(t)
              .reverse()
              .map((x) => ({ ...x, sign: x.sign === 1 ? -1 : 1 })),
          );
        }
        const t = g[i][i];
        if (t !== 1) {
          const node = r - 1 - i;
          peel([...reflection(b, node, t), ...reflection(b, node, neg(1))]);
        }
      }
    }
    for (const v of pivots) {
      const t = mul(g[v.i][v.j], inverse(v.c));
      if (t !== 0) {
        peel(v.word(t));
      }
    }
    if (!equal(g, identity(n))) {
      throw new Error('Failed local root factorization');
    }
    return result;
  }
  return { evaluate, factor };
}
