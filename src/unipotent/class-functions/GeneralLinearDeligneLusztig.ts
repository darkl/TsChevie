import { LaurentPolynomial, ONE } from '../../algebra/LaurentPolynomial.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../classical/characters/SymmetricCharacters.js';
import { typeAGreenValue } from '../type-a/TypeAGreenValues.js';
import type { GeneralLinearClassType, GeneralLinearPrimaryType } from './DeligneLusztigTypes.js';

const cache = new Map<string, LaurentPolynomial>();

/** Ordinary GL Green factor for one primary centralizer torus, expressed in ambient q. */
export function generalLinearGreenValue(
  primary: GeneralLinearPrimaryType,
  cycles: readonly number[],
): LaurentPolynomial {
  return typeAGreenValue({ ...primary, frobenius: 1 }, cycles);
}

/**
 * Deligne--Lusztig's character formula (1976, Theorem 4.2) on a GL primary type.
 * For C_G(s)^F=prod GL_m(q^d), allocate torus cycles to these factors and divide
 * their lengths by d. Each centralizer-torus class contributes its ordinary
 * Green value at q^d, weighted by z_lambda/prod(z_nu). These are normalizer
 * orders: no extra d^length(nu) belongs in the denominator. Distinct primary
 * polynomials remain separate factors even when their degree/partition agree.
 */
export function generalLinearDeligneLusztigValue(
  torus: readonly number[],
  parameter: GeneralLinearClassType,
): LaurentPolynomial {
  const key = JSON.stringify([torus, parameter]);
  const previous = cache.get(key);
  if (previous !== undefined) {
    return previous;
  }
  const n = torus.reduce((s, v) => s + v, 0);
  const counts = Array<number>(n + 1).fill(0);
  for (const part of torus) {
    counts[part]++;
  }
  const normalizer = partitionCentralizer(torus);
  const visit = (
    i: number,
    remaining: readonly number[],
    denominator: bigint,
    value: LaurentPolynomial,
  ): LaurentPolynomial => {
    if (i === parameter.length) {
      if (remaining.some((v) => v !== 0)) {
        return new LaurentPolynomial([]);
      }
      if (normalizer % denominator !== 0n) {
        throw new Error('Centralizer-torus normalizers must divide the ambient torus normalizer');
      }
      return value.mul(normalizer / denominator);
    }
    const primary = parameter[i];
    const m = primary.partition.reduce((s, v) => s + v, 0);
    const partitions = integerPartitions(m);
    let sum = new LaurentPolynomial([]);
    for (const partition of partitions) {
      const rest = [...remaining];
      let fits = true;
      for (const cycle of partition) {
        const length = cycle * primary.degree;
        if (rest[length] === undefined || rest[length] === 0) {
          fits = false;
          break;
        }
        rest[length]--;
      }
      if (fits) {
        const green = generalLinearGreenValue(primary, partition);
        sum = sum.add(
          visit(i + 1, rest, denominator * partitionCentralizer(partition), value.mul(green)),
        );
      }
    }
    return sum;
  };
  const result = visit(0, counts, 1n, ONE);
  cache.set(key, result);
  return result;
}
