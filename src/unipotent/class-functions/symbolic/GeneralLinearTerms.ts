import { ONE, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { GeneralLinearPrimaryType } from '../DeligneLusztigTypes.js';
import { thetaExpression } from './SymbolicElementArithmetic.js';
import { generalLinearGreenValue } from '../GeneralLinearDeligneLusztig.js';
import type {
  DeligneLusztigExpressionTerm,
  EigenvalueClassCondition,
  EigenvalueExpression,
  GeneralLinearEigenvalueType,
} from './ExpressionTypes.js';

/** Record existence assumptions without choosing a field or solving them. */
export function eigenvalueConditions(
  parameter: readonly GeneralLinearEigenvalueType[],
): readonly EigenvalueClassCondition[] {
  const result: EigenvalueClassCondition[] = [];
  for (const [i, primary] of parameter.entries()) {
    result.push(
      Object.freeze({ kind: 'nonzero', eigenvalue: primary.eigenvalue }),
      Object.freeze({
        kind: 'frobenius-orbit',
        eigenvalue: primary.eigenvalue,
        degree: primary.degree,
      }),
    );
    for (const other of parameter.slice(0, i)) {
      if (other.degree === primary.degree) {
        result.push(
          Object.freeze({
            kind: 'distinct-orbits',
            left: other.eigenvalue,
            right: primary.eigenvalue,
          }),
        );
      }
    }
  }
  return Object.freeze(result);
}

function eigenvalue(primary: GeneralLinearEigenvalueType): EigenvalueExpression {
  return Object.freeze({ kind: 'eigenvalue', name: primary.eigenvalue, degree: primary.degree });
}

/** Product of norms of the primary eigenvalues, with their Jordan multiplicities. */
export function eigenvalueDeterminant(
  parameter: readonly GeneralLinearEigenvalueType[],
): EigenvalueExpression {
  return splitSpectrumDeterminant(parameter, eigenvalue);
}

/** GL names and marked SL elements use the same product of norms with multiplicity. */
export function splitSpectrumDeterminant<P extends GeneralLinearPrimaryType>(
  parameter: readonly P[],
  eigenvalueOf: (primary: P) => EigenvalueExpression,
): EigenvalueExpression {
  const factors: EigenvalueExpression[] = [];
  for (const primary of parameter) {
    let value = eigenvalueOf(primary);
    if (primary.degree > 1) {
      value = Object.freeze({ kind: 'norm', value, fromDegree: primary.degree, toDegree: 1 });
    }
    const multiplicity = primary.partition.reduce((sum, part) => sum + part, 0);
    for (let i = 0; i < multiplicity; i++) {
      factors.push(value);
    }
  }
  if (factors.length === 1) {
    return factors[0];
  }
  return Object.freeze({ kind: 'product', factors: Object.freeze(factors) });
}

/**
 * Allocate each labeled torus cycle to a primary factor and a Frobenius phase.
 * A length-l cycle assigned to degree d becomes length l/d in the centralizer.
 * The shared GL Green factor supplies its coefficient at q^d. Keeping the cycle
 * positions and d possible phases expands the normalizer multiplicity in the
 * trivial-character formula into distinct theta arguments, each exactly once.
 */
export function generalLinearExpressionTerms(
  degrees: readonly number[],
  parameter: readonly GeneralLinearEigenvalueType[],
  maximumTerms: number,
): readonly DeligneLusztigExpressionTerm[] {
  const remaining = parameter.map((primary) =>
    primary.partition.reduce((sum, part) => sum + part, 0),
  );
  const centralizerCycles = parameter.map((): number[] => []);
  const assigned: number[] = [];
  const terms: DeligneLusztigExpressionTerm[] = [];

  const phases = (
    i: number,
    argument: readonly EigenvalueExpression[],
    coefficient: LaurentPolynomial,
  ): void => {
    if (i === assigned.length) {
      if (terms.length >= maximumTerms) {
        throw new RangeError('The symbolic torus-point sum exceeds maximumTerms');
      }
      terms.push(
        Object.freeze({
          coefficient,
          theta: thetaExpression(argument),
        }),
      );
      return;
    }

    const primary = parameter[assigned[i]];
    const value = eigenvalue(primary);
    for (let power = 0; power < primary.degree; power++) {
      let image = value;
      if (power > 0) {
        image = Object.freeze({ kind: 'frobenius', value, power });
      }
      phases(i + 1, [...argument, image], coefficient);
    }
  };

  const visit = (i: number): void => {
    if (i === degrees.length) {
      if (remaining.some((multiplicity) => multiplicity !== 0)) {
        return;
      }

      let coefficient = ONE;
      for (const [j, primary] of parameter.entries()) {
        coefficient = coefficient.mul(generalLinearGreenValue(primary, centralizerCycles[j]));
      }
      if (!coefficient.isZero) {
        phases(0, [], coefficient);
      }
      return;
    }

    for (const [j, primary] of parameter.entries()) {
      if (degrees[i] % primary.degree !== 0) {
        continue;
      }

      const length = degrees[i] / primary.degree;
      if (length > remaining[j]) {
        continue;
      }

      remaining[j] -= length;
      centralizerCycles[j].push(length);
      assigned.push(j);
      visit(i + 1);
      assigned.pop();
      centralizerCycles[j].pop();
      remaining[j] += length;
    }
  };

  visit(0);
  return Object.freeze(terms);
}
