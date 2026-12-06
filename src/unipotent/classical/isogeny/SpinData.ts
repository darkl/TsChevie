// Classical correspondence inputs follow MIT Chevie.jl weylbc.jl/weyld.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { spinClassData } from './SpinClassMetadata.js';
import { spinDConventions } from '../../type-d/TypeDConventions.js';
import { spinBClassData } from './SpinBClassMetadata.js';
import { spinBICCSeries } from '../springer/SpinBICC.js';
import { spinDICCSeries } from '../../type-d/TypeDICC.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { classicalBCFamilyData } from '../ClassicalBCData.js';
import { classicalSpringerData } from '../springer/ClassicalSpringer.js';
import { typeDFamilyData } from '../../type-d/TypeDData.js';
import { typeDSpringerData } from '../../type-d/TypeDSpringer.js';
import { spinBComponents } from './SpinBComponents.js';
import { spinComponents, spinFaithfulFixed } from './SpinComponents.js';
import { spinBSpringerSeries, spinSpringerSeries } from '../springer/SpinSpringer.js';
import type { SpinValueFamily } from './SpinValues.js';

/**
 * Supply odd-dimensional Spin inputs to the common table assembly.
 * Its center C2 is fixed over every odd field; the same faithful blocks apply
 * at every field size, using the actual semisimple simply connected lattice.
 */
export function spinBValueFamily(group: RootDatum): SpinValueFamily {
  const rank = group.semisimpleRank;
  const springer = classicalSpringerData('B', rank, true, 0);
  const center = group.rootLattice.quotient;

  if (center.freeRank !== 0 || center.torsion.length !== 1 || center.torsion[0] !== 2n) {
    throw new RangeError('Spin B values require the full semisimple simply connected datum');
  }

  const family: SpinValueFamily = {
    key: 'spin',
    geometricClasses: springer.classes,
    springer,
    base: () => classicalBCFamilyData('B', rank, 0, springer),
    components: () => spinBComponents(springer),
    extraSeries: (components) => spinBSpringerSeries(springer, rank, components),
    classData: (field) => spinBClassData(group, family, field),
    iccSeries: (index, field) => spinBICCSeries(group, family, index, field),
    faithfulFixed: (q) => {
      if (q % 2n === 0n) {
        throw new RangeError('Spin component descent requires odd characteristic');
      }

      return true;
    },
  };

  return family;
}

/** Supply Spin D inputs with its integral-center q*diagram Frobenius action. */
export function spinDValueFamily(group: RootDatum, coset?: RootDatumCoset): SpinValueFamily {
  const rank = group.semisimpleRank;
  const springer = typeDSpringerData(rank, 0, false, coset !== undefined);

  const family: SpinValueFamily = {
    key: 'spin',
    geometricClasses: springer.classes,
    springer,
    base: () => typeDFamilyData(rank, 0, springer, coset !== undefined),
    components: (faithful) => spinComponents(springer, rank, faithful),
    extraSeries: (components, faithful) => spinSpringerSeries(springer, rank, components, faithful),
    classData: (field) =>
      spinClassData(group, family, spinDConventions(coset !== undefined), field),
    faithfulFixed: (q) => spinFaithfulFixed(group, coset, q),
  };

  return {
    ...family,
    iccSeries: (index, field) => spinDICCSeries(group, family, index, field, coset !== undefined),
  };
}
