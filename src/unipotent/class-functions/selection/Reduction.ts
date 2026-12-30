import { polynomial } from './Exact.js';
import { coefficients } from './Multiplicity.js';
import type { OrdinaryPage, OrdinaryPhase, OrdinaryTerm, OrdinaryValue } from './Types.js';

/** A positive certificate proves identical vanishing in every branch. A nonempty
 * result may still vanish by a relation outside the selected reduction rules. */
export interface OrdinaryReduction {
  readonly certifiedZero: boolean;
  readonly value: OrdinaryValue;
}

/** Each branch must start at term zero and have no continuation.
 * Combining the polynomials uses exact cyclotomic addition, including half powers. */
export function reduction(
  value: OrdinaryValue,
  normalize?: (phase: OrdinaryPhase) => OrdinaryPhase,
): OrdinaryReduction {
  let certifiedZero = true;
  function reduce(page: OrdinaryPage<OrdinaryTerm>) {
    if (page.nextOffset !== null) {
      throw new RangeError('Increase maximumTerms to reduce the complete phase sum');
    }
    const sums = new Map<string, OrdinaryTerm>();
    for (const term of page.items) {
      const phase = normalize?.(term.phase) ?? term.phase;
      const key = JSON.stringify(phase);
      const previous = sums.get(key);
      let coefficient = term.coefficient;
      if (previous !== undefined) {
        coefficient = polynomial(coefficients(previous.coefficient).add(coefficients(coefficient)));
      }
      if (coefficient.terms.length === 0) {
        sums.delete(key);
      } else {
        sums.set(key, { coefficient, phase });
      }
    }
    if (sums.size > 0) {
      certifiedZero = false;
    }
    return { items: Array.from(sums.values()), nextOffset: null };
  }
  if (value.kind === 'generic') {
    const terms = reduce(value.terms);
    return { certifiedZero, value: { kind: 'generic', terms } };
  }
  const branches = value.branches.map((b) => ({ ...b, terms: reduce(b.terms) }));
  return { certifiedZero, value: { kind: 'cases', branches } };
}
