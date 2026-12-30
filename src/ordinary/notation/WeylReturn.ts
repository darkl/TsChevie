import { identity } from '../../algebra/Matrix.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import type { OrdinaryExceptionalCentre } from '../index.js';

/** Encode a Weyl operator by successively reflecting its image of
 * the regular dominant coweight ρ∨ into the fundamental chamber.
 * The most negative root pairing gives a short word even for w₀.
 * Every step shortens Coxeter length and ρ∨ has trivial stabilizer. */
function notation(rank: number) {
  const K = cartanmat('E', rank);
  const W = new RootDatum(identity(rank), K);
  const roots = W.roots.slice(0, W.N);
  function pairing(r: readonly number[], v: readonly number[]) {
    return r.reduce((s, x, i) => s + x * v[i], 0);
  }
  const coroots = roots.map((r) => K.map((row) => pairing(row, r)));
  function reflect(v: number[], i: number, c: number) {
    return v.map((x, j) => x - c * coroots[i][j]);
  }
  const cache = new Map<string, string>();
  function letters(column: number[]) {
    const key = column.join(),
      known = cache.get(key);
    if (known !== undefined) {
      return known;
    }
    let v = column,
      word = '';
    for (let n = 0; v.some((x) => x < 0); n++) {
      if (n >= W.N) {
        throw new Error('Invalid Weyl return');
      }
      let j = 0,
        c = 0;
      for (const [i, r] of roots.entries()) {
        const a = pairing(r, v);
        if (a < c) {
          c = a;
          j = i;
        }
      }
      word += ['r', 's'][Number(j < rank)] + j;
      v = reflect(v, j, c);
    }
    if (v.some((x) => x !== 1)) {
      throw new Error('Expected the orbit of the regular coweight');
    }
    cache.set(key, word);
    return word;
  }
  return (d: OrdinaryExceptionalCentre) => {
    const twist = d.embedding!.twist;
    const v = twist.reduceRight((u, i) => reflect(u, i, u[i]), Array<number>(rank).fill(1));
    let word = letters(v);
    const long = 's' + twist.join('s');
    if (word.length >= long.length) {
      word = long;
    }
    if (word === '') {
      word = '1';
    }
    let stabilizer = '';
    if (d.component !== undefined) {
      const c = d.component.map((row) => row.reduce((t, x) => t + Number(x), 0));
      stabilizer = 'C' + d.componentOrder + '(' + letters(c) + ')';
    }
    return { word, stabilizer };
  };
}
const charts = new Map<number, ReturnType<typeof notation>>();

/** Return and cyclic stabilizer in the ambient adjoint frame. */
export function weylReturn(rank: number, d: OrdinaryExceptionalCentre) {
  let chart = charts.get(rank);
  if (chart === undefined) {
    chart = notation(rank);
    charts.set(rank, chart);
  }
  return chart(d);
}
