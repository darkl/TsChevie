// Unitary Springer conventions follow MIT Chevie.jl Ucl.jl and weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { typeADegreeBounds, typeAEnnola } from './TypeADegrees.js';
import { unitaryCharacterName } from './UnitaryPartitions.js';
import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { UnipotentFamily } from '../UnipotentFamily.js';
import { TypeAUnipotentFamily, typeAProvider, withTypeAMetadata } from './TypeAProvider.js';
import { cyclicTypeAFamily, type CyclicTypeAConventions } from './CyclicTypeAValues.js';

const unitaryConventions: CyclicTypeAConventions = Object.freeze({
  familyName: 'unitary',
  frobeniusScalar: -1,
  transformPolynomial: (value: LaurentPolynomial, degree: number): LaurentPolynomial => {
    if (degree > 2) {
      return typeAEnnola(value);
    }

    return value;
  },
  unipotentRowTransform: (partition: readonly number[], degree: number) => {
    if (degree <= 2) {
      return (value: LaurentPolynomial): LaurentPolynomial => value;
    }

    const { A } = typeADegreeBounds(partition);

    return (value: LaurentPolynomial): LaurentPolynomial => typeAEnnola(value, A);
  },
  characterName: unitaryCharacterName,
});

/** Select a unitary value capability from the full root datum and normalized diagram action. */
export function unitaryProvider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  if (coset === undefined) {
    throw new RangeError('A unitary provider requires a Frobenius coset');
  }

  const indices = group.components[0].indices;

  // At A1 the graph action is trivial, but value tables retain the unitary
  // q+1 field branch. Test reversal first, unlike character and ICC selection.
  if (!indices.every((r, i) => coset.phi[r] === indices[indices.length - 1 - i])) {
    if (indices.every((r) => coset.phi[r] === r)) {
      return typeAProvider(group, characteristic);
    }

    throw new RangeError('Type-A values require the split or unitary diagram action');
  }

  const family = new TypeAUnipotentFamily(group, characteristic, -1);

  return withTypeAMetadata(
    family,
    cyclicTypeAFamily(group, characteristic, family.geometricClasses, unitaryConventions),
  );
}
