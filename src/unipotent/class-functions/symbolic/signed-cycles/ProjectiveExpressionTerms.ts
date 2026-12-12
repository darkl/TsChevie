import type { DeligneLusztigExpressionTerm } from '../ExpressionTypes.js';
import { symbolicPointKey, thetaExpression } from '../SymbolicElementArithmetic.js';
import type { SignedCycleMatch } from './SignedCycleData.js';

/**
 * Add lifted Green contributions at equal projected arguments. Projecting one
 * fixed covering class already accounts for every component transport; no
 * extra scalar orbit sum, stabilizer multiplier or averaging is applied.
 */
export function projectedExpressionTerms(
  matches: Iterable<SignedCycleMatch>,
): readonly DeligneLusztigExpressionTerm[] {
  const contributions = new Map<string, SignedCycleMatch>();
  for (const term of matches) {
    const key = symbolicPointKey(term.point);
    const previous = contributions.get(key);
    let coefficient = term.coefficient;
    if (previous !== undefined) {
      coefficient = previous.coefficient.add(coefficient);
    }
    contributions.set(key, { point: term.point, coefficient });
  }
  return Object.freeze(
    [...contributions.values()].map(({ point, coefficient }) =>
      Object.freeze({ coefficient, theta: thetaExpression(point.map((p) => p.expression)) }),
    ),
  );
}
