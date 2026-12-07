import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { partitionStatistic } from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { quantumHookProductAt, schurParameterRatio } from './SchurHooks.js';

/** Standard-trace Schur element: q^(-n(lambda)) times the quantum hook product, q=-a/b. */
export function typeASchurElement(algebra: HeckeAlgebra, partition: readonly number[]): Polynomial {
  const roots = algebra.parameters[0] ?? ([Polynomial.of(1), Polynomial.of(-1)] as const);
  // Rescaling T_s by -1/b preserves its identity-coefficient trace.
  const ratio = schurParameterRatio(roots);
  return quantumHookProductAt(partition, ratio).mul(ratio.pow(-partitionStatistic(partition)));
}
