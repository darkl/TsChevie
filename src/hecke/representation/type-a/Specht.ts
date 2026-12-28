// Specht model in MIT Chevie.jl src/tbl/weyla.jl:110–119 and src/Murphy.jl.
// Andrew Mathas (C) 1998. Copyright (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import { partitionName } from '../../../unipotent/classical/characters/PartitionNames.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckePartitionParameter } from '../../characters/HeckeCharacterTypes.js';
import { generatorModel } from '../TableauAction.js';
import type { IndexedHeckeRepresentation } from '../Types.js';
import { spechtGenerator } from './Garnir.js';
import { indexedPartitions } from '../../characters/ClassicalAxes.js';
import { TableauBasis } from './Tableaux.js';

/** A type-A Specht module in the scaled standard-tableau basis. */
export interface SpechtRepresentation extends IndexedHeckeRepresentation {
  /** Native partition of rank+1, including [1] for the empty diagram. */
  readonly parameter: HeckePartitionParameter;
  /** Same partition name as in the ordered character table. */
  readonly label: string;
  /** One-based tableau entries in rows, at a zero-based basis index. */
  tableau(index: number): readonly (readonly number[])[];
}

/**
 * Build a single type-A module from its partition, without enumerating
 * partitions, group elements or the entire tableau basis. With roots (a,b)
 * the tableau t scales the right Murphy vector by (-b)^length(t).
 * Generator matrices use source columns and the original ambient frame.
 * All word traces are derived from this action, including at zero roots.
 * @throws RangeError for a wrong shape, another type or an unsafe dimension.
 */
export function spechtRepresentation(
  algebra: HeckeAlgebra,
  partition: readonly number[],
): SpechtRepresentation {
  const components = algebra.group.cartantype;
  if (components.length > 1 || (components.length === 1 && components[0][0] !== 'A')) {
    throw new RangeError('A Specht module requires a single type A diagram or the empty group');
  }
  const basis = new TableauBasis(partition, algebra.group.rank.length + 1);
  const parameter = Object.freeze({ family: 'A' as const, partition: basis.shape });
  const label = partitionName(basis.shape);
  const roots = algebra.parameters[0] ?? ([P.of(1), P.of(-1)] as const);
  return generatorModel(
    algebra,
    components[0]?.[1] ?? [],
    basis.dimension,
    spechtGenerator(roots, basis),
    {
      parameter,
      label,
      tableau: (index: number) => basis.tableau(index),
    },
    () => indexedPartitions(basis.first.length).size,
  );
}
