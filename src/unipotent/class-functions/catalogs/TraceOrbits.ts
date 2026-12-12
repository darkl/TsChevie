import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { SignedEigenvalueCycle } from '../symbolic/ConstrainedExpressionTypes.js';
import { elementPower, elementProduct } from '../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../symbolic/SymbolicElementTypes.js';
import { primaryMultiplicity } from './PrimaryCounting.js';
import type { EigenvalueExpression } from '../symbolic/ExpressionTypes.js';

/** One irreducible orbit of y = x + mu/x, with its quadratic splitting sign. */
export interface SignedTraceOrbit {
  /** Frobenius degree of the trace. */
  readonly degree: number;
  /** +1 if x²−yx+mu splits over the trace field, −1 if the two roots are exchanged. */
  readonly sign: 1 | -1;
}

/** Jordan refinement of one trace orbit. Its contribution to rank is degree times partition size. */
export interface DecoratedTraceOrbit extends SignedTraceOrbit {
  /** Jordan sizes on this block, normalized in descending order. */
  readonly partition: readonly number[];
}

/** An additive trace-orbit key, separate from the multiplicative theta-coordinate language. */
export interface TraceOrbitKey {
  readonly kind: 'trace-orbit';
  /** Exact Frobenius degree of the trace, under the profile's class conditions. */
  readonly degree: number;
  /** The two summands x and mu/x; their sum is invariant under reciprocal orientation. */
  readonly terms: readonly [EigenvalueExpression, EigenvalueExpression];
}

/** Availability of distinct irreducible trace polynomials in one signed degree. */
export interface TraceOrbitCapacity extends SignedTraceOrbit {
  readonly kind: 'orbit-capacity';
  /** Number of different trace polynomials selected by the profile. */
  readonly required: number;
  /** Size of the pool as a polynomial in q. */
  readonly available: RationalLaurentPolynomial;
}

/** Multiplicative coordinates keep both roots of the quadratic in a single trace orbit. */
export function traceOrbitKeys(
  cycles: readonly SignedEigenvalueCycle[],
  multiplier: SymbolicElement,
): readonly TraceOrbitKey[] {
  const traceOrbits = cycles.map(
    (cycle): TraceOrbitKey =>
      Object.freeze({
        kind: 'trace-orbit',
        degree: cycle.length,
        terms: Object.freeze([
          cycle.element.expression,
          elementProduct([multiplier, elementPower(cycle.element, -1)]).expression,
        ] as const),
      }),
  );
  return Object.freeze(traceOrbits);
}

/**
 * Group distinct trace polynomials by their finite pool. Equal partitions can
 * be permuted freely. Different Jordan decorations label different assignments.
 */
export function traceOrbitMultiplicity(
  primary: readonly DecoratedTraceOrbit[],
  orbitCount: (degree: number, sign: 1 | -1) => RationalLaurentPolynomial,
): {
  readonly multiplicity: RationalLaurentPolynomial;
  readonly conditions: readonly TraceOrbitCapacity[];
} {
  const conditions: TraceOrbitCapacity[] = [];
  const pools = new Map<string, DecoratedTraceOrbit[]>();
  for (const block of primary) {
    const key = `${block.degree}:${block.sign}`;
    const pool = pools.get(key) ?? [];
    pool.push(block);
    pools.set(key, pool);
  }
  const choices = [...pools.values()].map((blocks) => {
    const first = blocks[0];
    const count = orbitCount(first.degree, first.sign);
    conditions.push(
      Object.freeze({
        kind: 'orbit-capacity',
        degree: first.degree,
        sign: first.sign,
        required: blocks.length,
        available: count,
      }),
    );
    return { count, decorations: blocks.map((block) => block.partition.join(',')) };
  });
  return { multiplicity: primaryMultiplicity(choices), conditions: Object.freeze(conditions) };
}
