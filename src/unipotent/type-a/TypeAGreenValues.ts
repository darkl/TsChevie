import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { integerPartitions } from '../classical/characters/SymmetricCharacters.js';
import { integralLeviPolynomialPower } from '../levi/shared/LeviCharacters.js';
import { typeAEnnola } from './TypeADegrees.js';
import { typeAValueData } from './TypeAValues.js';

/** One rational GL_m(q^d) or U_m(q^d) centralizer block with Jordan partition lambda. */
export interface TypeAGreenBlock {
  readonly degree: number;
  readonly partition: readonly number[];
  readonly frobenius: 1 | -1;
}

/**
 * Select Q_rho^lambda from the cached ordinary type-A Green factorization.
 * rho is the physical torus cycle partition, not a preferred-extension word.
 * The unitary return twist applies Ennola in the block variable r first;
 * substitution r=q^d then gives Q_rho^lambda(-q^d), including even d.
 * No finite field is chosen and the same factorization serves all partitions.
 */
export function typeAGreenValue(
  block: TypeAGreenBlock,
  cycles: readonly number[],
): LaurentPolynomial {
  const n = block.partition.reduce((sum, part) => sum + part, 0);
  const partitions = integerPartitions(n);
  const rowKey = [...cycles].sort((a, b) => b - a).join(',');
  const row = partitions.findIndex((partition) => partition.join(',') === rowKey);
  const column = partitions.findIndex(
    (partition) => partition.join(',') === block.partition.join(','),
  );
  if (row < 0 || column < 0) {
    throw new Error('Primary Green factors require partitions of the same dimension');
  }

  let value = typeAValueData(n).green[row][column];
  if (block.frobenius === -1) {
    value = typeAEnnola(value);
  }

  return integralLeviPolynomialPower(value, block.degree);
}
