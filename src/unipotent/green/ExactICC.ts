import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../FiniteField.js';
import type {
  ExactICCNumericMatrix,
  ExactICCPolynomialMatrix,
  ExactICCSeriesData,
  ExactNumericICCTable,
  ExactSymbolicICCTable,
  ICCIndexing,
  ICCPolynomialMatrix,
  ICCSeriesData,
} from './ICCTypes.js';
import type { UnipotentClasses } from './UnipotentClasses.js';

function liftMatrix(matrix: ICCPolynomialMatrix): ExactICCPolynomialMatrix {
  return Object.freeze(
    matrix.map((row) => Object.freeze(row.map((value) => CyclotomicHalfPolynomial.of(value)))),
  );
}

/** Embed cached rational ICC factors into the exact scalar domain without another factorization. */
export function liftICCData(data: ICCSeriesData): ExactICCSeriesData {
  return Object.freeze({
    ...data,
    scalar: liftMatrix(data.scalar),
    L: liftMatrix(data.L),
    omega: liftMatrix(data.omega),
  });
}

function evaluateMatrix(matrix: ExactICCPolynomialMatrix, q: bigint): ExactICCNumericMatrix {
  return Object.freeze(matrix.map((row) => Object.freeze(row.map((value) => value.evaluate(q)))));
}

/**
 * Attach the original input to exact ICC factors and evaluate only at specialization.
 * P[y,x] and both pairings retain the provider's geometric indices and scalar basis.
 * The validator belongs to the family; this boundary has no family dispatch or solver.
 */
export function exactICCRecord(
  uc: UnipotentClasses,
  series: number,
  data: ExactICCSeriesData,
): ExactSymbolicICCTable {
  const { scalar, L, omega, validateField, ...metadata } = data;
  let input: Pick<ICCIndexing, 'uc' | 'group' | 'coset'> = { uc, group: uc.group };

  if (uc.coset !== undefined) {
    input = { ...input, coset: uc.coset };
  }

  const indexing = { ...metadata, ...input, series, characteristic: uc.characteristic };

  return Object.freeze({
    ...indexing,
    scalar,
    L,
    omega,
    specialize(fieldSize: number | bigint): ExactNumericICCTable {
      const field = finiteField(fieldSize, uc.characteristic);
      validateField(field);

      return Object.freeze({
        ...indexing,
        fieldSize: field.q,
        characteristic: field.characteristic,
        frobeniusPower: field.exponent,
        scalar: evaluateMatrix(scalar, field.q),
        L: evaluateMatrix(L, field.q),
        omega: evaluateMatrix(omega, field.q),
      });
    },
  });
}
