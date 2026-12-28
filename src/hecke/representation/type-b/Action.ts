import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import {
  applyGenerator,
  cachedGenerator,
  type Column,
  type GeneratorColumn,
} from '../TableauAction.js';
import { spechtGenerator } from '../type-a/Garnir.js';
import type { BitableauBasis, BitableauPosition } from './Bitableaux.js';

/**
 * Induce the two Specht actions along binary shuffles, then apply the
 * polynomial first-colour operator. See docs/hecke-representations.md
 * for the rotation argument and the four-braid. No residues are divided.
 */
export function bipartitionGenerator(
  basis: BitableauBasis,
  [A, B]: HeckeParameters[number],
  chain: HeckeParameters[number],
): GeneratorColumn {
  const [a, b] = chain;
  const h = a.add(b),
    d = a.mul(b).neg(),
    correction = h.neg(),
    flip = correction.mul(B);
  const first = spechtGenerator(chain, basis.first);
  const second = spechtGenerator(chain, basis.second);
  const one = P.of(1);
  const rank = basis.rank;

  /** The first colour is already an A eigenvector. A leading one can
   * exchange with each later zero. Each crossed one contributes T in the
   * second diagram, each earlier zero contributes T-h in reverse order
   * in the first diagram. */
  function special(source: number, { colours, first: i, second: j }: BitableauPosition): Column {
    if (colours[0] === 0) {
      return new Map([[source, A]]);
    }
    const result = new Map([[source, B]]);
    if (flip.isZero) {
      return result;
    }
    let zeros = 0,
      ones = 0;
    let right: Column = new Map([[j, flip]]);
    for (let k = 1; k < rank && zeros < basis.leftSize; k++) {
      if (colours[k] === 1) {
        right = applyGenerator(second, ones, right);
        ones++;
        continue;
      }
      let left: Column = new Map([[i, one]]);
      for (let l = zeros - 1; l >= 0; l--) {
        left = applyGenerator(first, l, left, correction);
      }
      const target = colours.slice();
      target[0] = 0;
      target[k] = 1;
      for (const [x, u] of left) {
        for (const [y, v] of right) {
          result.set(basis.index(target, x, y), u.mul(v));
        }
      }
      zeros++;
    }
    return result;
  }

  function compute(s: number, source: number): Column {
    const position = basis.position(source);
    if (s === 0) {
      return special(source, position);
    }
    const { colours, first: i, second: j } = position;
    const c = colours[s - 1];
    if (c !== colours[s]) {
      const target = colours.slice();
      target[s - 1] = colours[s];
      target[s] = c;
      const row = basis.index(target, i, j);
      if (c === 0) {
        return new Map([[row, one]]);
      }
      return new Map([
        [row, d],
        [source, h],
      ]);
    }
    let local = 0;
    for (let k = 0; k < s - 1; k++) {
      if (colours[k] === c) {
        local++;
      }
    }
    const result = new Map<number, P>();
    if (c === 0) {
      for (const [x, u] of first(local, i)) {
        result.set(basis.index(colours, x, j), u);
      }
    } else {
      for (const [y, v] of second(local, j)) {
        result.set(basis.index(colours, i, y), v);
      }
    }
    return result;
  }
  return cachedGenerator(rank, compute);
}
