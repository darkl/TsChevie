// Parameter and label convention in MIT Chevie.jl weylbc.jl:203–204
// and cmplximp.jl (Gunter Malle and Jean Michel). Copyright (c) 2025
// Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Bipartition } from '../../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionName } from '../../../unipotent/classical/characters/PartitionNames.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeBipartitionParameter } from '../../characters/HeckeCharacterTypes.js';
import { indexedBipartitions } from '../../characters/ClassicalAxes.js';
import { generatorModel } from '../TableauAction.js';
import type { IndexedHeckeRepresentation } from '../Types.js';
import { bipartitionGenerator } from './Action.js';
import { BitableauBasis, type StandardBitableau } from './Bitableaux.js';

/** The polynomial B/C module on a shuffle of two standard tableau bases. */
export interface BipartitionRepresentation extends IndexedHeckeRepresentation {
  /** Ordered bipartition attached to the two special-node roots. */
  readonly parameter: HeckeBipartitionParameter;
  /** Native table name, with the components separated by a dot. */
  readonly label: string;
  /** Immutable one-based tableau entries at a zero-based basis index. */
  bitableau(index: number): StandardBitableau;
}

/**
 * Select a single B or C diagram by bipartition, with arbitrary ordered
 * root pairs on the special node and chain. Every trace comes from the
 * sparse action. At singular parameters the label remains generic.
 * Rank one is identified as A1 and uses spechtRepresentation instead.
 * @throws RangeError for the wrong diagram, shape or an unsafe basis dimension.
 */
export function bipartitionRepresentation(
  algebra: HeckeAlgebra,
  pair: Bipartition,
): BipartitionRepresentation {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || (components[0][0] !== 'B' && components[0][0] !== 'C')) {
    throw new RangeError(
      'A bipartition module requires a single type B or C diagram of rank at least two',
    );
  }
  const frame = components[0][1];
  const basis = new BitableauBasis(pair, frame.length);
  const parameter = Object.freeze({ family: 'B' as const, bipartition: basis.shape });
  const generator = bipartitionGenerator(
    basis,
    algebra.parameters[frame[0]],
    algebra.parameters[frame[1]],
  );
  return generatorModel(
    algebra,
    frame,
    basis.dimension,
    generator,
    {
      parameter,
      label: basis.shape.map(partitionName).join('.'),
      bitableau: (index: number) => basis.bitableau(index),
    },
    () => indexedBipartitions(frame.length).size,
  );
}
