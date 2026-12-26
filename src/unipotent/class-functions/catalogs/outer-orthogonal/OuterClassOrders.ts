import { ONE, ZERO, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { orthogonalFactorOrder } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { OrthogonalOuterSummand } from '../../irreducible/full-orthogonal/OuterTypes.js';
import type { EvenOrthogonalOuterMark } from './OuterClassTypes.js';

/**
 * Extract [t^n] sum_{d positive odd} t^(d²) / prod_j (1−t^j)(1−qt^j).
 * The fixed primary contributes the odd squares times the bipartition series.
 * Unique factorization of nonzero-constant monics supplies (1−t^j)/(1−qt^j)
 * at each free Jordan size. No enumeration of Springer tables is needed.
 */
export function outerClassCount(rank: number): LaurentPolynomial {
  const counts = Array<LaurentPolynomial>(rank + 1).fill(ZERO);
  for (let d = 1; d * d <= rank; d += 2) {
    counts[d * d] = ONE;
  }
  for (let j = 1; j < rank; j++) {
    for (const weight of [ONE, q]) {
      for (let i = j + 1; i <= rank; i++) {
        counts[i] = counts[i].add(counts[i - j].mul(weight));
      }
    }
  }
  return counts[rank];
}

/**
 * Full O centralizer on the 1-primary. Fulman–Saxl–Tiep, Thm. 2.5(ii)(c)
 * and (7), with the dimension in De Franceschi–Liebeck–O'Brien (5.2.2).
 * Count each full component factor once, using connected orders below.
 */
export function outerFixedCentralizer(
  mark: EvenOrthogonalOuterMark,
  blocks: readonly (readonly number[])[],
  representative: readonly OrthogonalOuterSummand[],
): LaurentPolynomial {
  const multiplicities = new Map<number, number>();
  const zero = new Set(mark.epsilonZeroParts);
  let dimension = 0;
  for (const [i, h] of mark.partition.entries()) {
    multiplicities.set(h, (multiplicities.get(h) ?? 0) + 1);
    const active = h % 2 === 0 && !zero.has(h);
    const chi = Math.floor((h + 1) / 2) + Number(active);
    dimension += (i + 1) * h - chi;
  }

  let reductive = ONE;
  for (const [h, count] of multiplicities) {
    // Leave one or two V(h) at an active size, pairing all remaining copies.
    const active = h % 2 === 0 && !zero.has(h);
    const pairs = Math.floor((count - Number(active)) / 2);
    if (pairs === 0) {
      continue;
    }
    let form: OrthogonalOuterSummand['form'] | undefined;
    if (h % 2 === 1 && blocks.some((b) => b.length === 1 && b[0] === h)) {
      // Only an isolated odd W contributes an orthogonal factor.
      const nonsplit = representative.filter((b) => b.length === h && b.form === 'nonsplit').length;
      form = 'split';
      if (nonsplit % 2 === 1) {
        form = 'nonsplit';
      }
    }
    reductive = reductive.mul(orthogonalFactorOrder(pairs, form));
  }

  return reductive.shift(dimension - reductive.degree).mul(2n ** BigInt(blocks.length));
}
