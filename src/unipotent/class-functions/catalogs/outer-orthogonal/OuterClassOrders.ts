import { ONE, ZERO, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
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

/** Twice the number of O classes that split in SO. The two products count
 * all split orbits and their Witt-weighted sum. The fixed primary consists
 * entirely of paired even sizes. See docs/even-outer-classes.md. */
export function twiceSplitCount(rank: number, form: 'split' | 'nonsplit'): LaurentPolynomial {
  const unsigned = Array<LaurentPolynomial>(rank + 1).fill(ZERO);
  unsigned[0] = ONE;
  for (let j = 1; j <= rank; j += 2) {
    for (let n = rank; n >= j; n--) {
      unsigned[n] = unsigned[n].sub(unsigned[n - j]);
    }
  }

  const signed = [...unsigned];
  for (let j = 1; j <= rank; j++) {
    for (let n = j; n <= rank; n++) {
      unsigned[n] = unsigned[n].add(unsigned[n - j].mul(q));
      if (j % 2 === 0) {
        signed[n] = signed[n].add(signed[n - j].mul(q));
      }
    }
  }
  if (form === 'nonsplit') {
    return unsigned[rank].sub(signed[rank]);
  }
  return unsigned[rank].add(signed[rank]);
}
