import { minuscule } from '../src/ordinary/representatives/minuscule/Module.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import type { Matrix } from '../src/ordinary/representatives/Matrix.js';
import { action, arrows } from '../src/ordinary/representatives/minuscule/Roots.js';

// Binary row operations, with two 32-bit words per weight.
// Precompute the effect of x_i(t)n_i on each byte of a row.
function gallery() {
  const m = minuscule(7),
    W = m.datum;
  function panel(i: number, t: number) {
    const pairs = m.pairs[i];
    const halves = Array.from({ length: 2 }, (_, h) =>
      Array.from({ length: 7 }, (_, k) => {
        const a = new Uint32Array(256);
        for (let j = 1; j < 256; j++) {
          const v = Array.from({ length: 56 }, (_, l) => Number(l >> 3 === k) * ((j >> l % 8) & 1));
          for (const { high, low } of pairs) {
            const x = v[high];
            v[high] = v[low] ^ (t * x);
            v[low] = x;
          }
          let mask = 0;
          for (let l = h * 32; l < Math.min(56, (h + 1) * 32); l++) {
            mask |= v[l] << l % 32;
          }
          a[j] = mask;
        }
        return a;
      }),
    );
    const [a, b, c, d, e, f, g] = halves[0],
      [A, B, C, D, E, F, G] = halves[1];
    return (prev: Uint32Array, next: Uint32Array) => {
      for (let j = 0; j < 112; j += 2) {
        const x = prev[j],
          y = prev[j + 1];
        next[j] =
          a[x & 255] ^
          b[(x >>> 8) & 255] ^
          c[(x >>> 16) & 255] ^
          d[x >>> 24] ^
          e[y & 255] ^
          f[(y >>> 8) & 255] ^
          g[y >>> 16];
        next[j + 1] =
          A[x & 255] ^
          B[(x >>> 8) & 255] ^
          C[(x >>> 16) & 255] ^
          D[x >>> 24] ^
          E[y & 255] ^
          F[(y >>> 8) & 255] ^
          G[y >>> 16];
      }
      for (const { high, low } of pairs) {
        const r = high * 2,
          s = low * 2,
          x = next[s],
          y = next[s + 1];
        next[s] = next[r] ^ (x * t);
        next[s + 1] = next[r + 1] ^ (y * t);
        next[r] = x;
        next[r + 1] = y;
      }
    };
  }
  const panels = m.pairs.map((_, i) => [panel(i, 0), panel(i, 1)]);
  function pack(u: Matrix) {
    const a = new Uint32Array(112);
    for (const [i, row] of u.entries()) {
      for (const [j, x] of row.entries()) {
        a[2 * i + (j >> 5)] |= x << j % 32;
      }
    }
    return a;
  }
  const coords = arrows(m).map(([{ high, low }]) => ({
    index: high * 2 + (low >> 5),
    mask: 1 << low % 32,
  }));
  const J = [1, 2, 3, 4];
  const levi = coords.filter((_, i) => W.roots[i].every((x, j) => x === 0 || J.includes(j)));
  function key(a: Uint32Array) {
    let k = 0;
    for (const { index, mask } of levi) {
      k = 2 * k + Number((a[index] & mask) !== 0);
    }
    return k;
  }
  // A product of positive root groups contributes to a Levi
  // coefficient only if every summand of its weight is in that
  // Levi. Read one entry per root, in triangular order. The two
  // regular classes each form a single U(2)-orbit, as a regular
  // unipotent lies in a unique Borel and T(2) is trivial.
  const X = action(m, fields(2, false).base);
  const origin = X.word(J.map((root) => ({ root, parameter: 1 })));
  const positive = new Set([key(pack(origin))]);
  const queue = [origin];
  for (const v of queue) {
    for (const r of J) {
      const w = v.map((row) => row.slice());
      X.left(w, r, 1);
      X.right(w, r, 1);
      const k = key(pack(w));
      if (!positive.has(k)) {
        positive.add(k);
        queue.push(w);
      }
    }
  }
  if (positive.size !== 128) {
    throw new Error('Wrong D4 regular orbit');
  }
  // Traverse one reduced gallery per Weyl position. A fixed final
  // chamber forces all intermediate chambers. Only simple panels with
  // vanishing root coordinate have other fixed chambers.
  const n = 2 * W.N;
  const words = Array.from({ length: W.N + 1 }, () => new Uint8Array(n));
  for (let i = 0; i < n; i++) {
    words[0][i] = i;
  }
  const levels = words.map(() => new Uint32Array(112));
  let total = 0,
    signed = 0;
  function visit(depth: number) {
    total++;
    const u = levels[depth],
      w = words[depth];
    let zeros = 0;
    for (let i = 0; i < 7; i++) {
      if ((u[coords[i].index] & coords[i].mask) === 0) {
        zeros |= 1 << i;
      }
    }
    if ((zeros & 30) === 0) {
      signed += positive.has(key(u)) ? 1 : -1;
    }
    outer: for (let i = 0; i < 7; i++) {
      if ((zeros & (1 << i)) === 0 || w[i] >= W.N) {
        continue;
      }
      const s = W.generators[i];
      for (let j = 0; j < i; j++) {
        if (w[s[j]] >= W.N) {
          continue outer;
        }
      }
      const next = words[depth + 1];
      for (let j = 0; j < n; j++) {
        next[j] = w[s[j]];
      }
      for (let t = 0; t < 2; t++) {
        panels[i][t](u, levels[depth + 1]);
        visit(depth + 1);
      }
    }
  }
  return (u: Matrix) => {
    total = 0;
    signed = 0;
    levels[0] = pack(u);
    visit(0);
    return { total, signed };
  };
}
/** Rational Borel count and the difference of regular D₄
 * projections on the two classes of split D₄(2). */
export const flags = gallery();
