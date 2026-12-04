// Unitary Springer conventions follow MIT Chevie.jl Ucl.jl and weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { unitaryCharacterName } from './UnitaryPartitions.js';
import { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import type { UnipotentFamily } from './UnipotentFamily.js';
import { TypeAUnipotentFamily, typeAProvider } from './TypeAProvider.js';
import { cyclicTypeAFamily, type CyclicTypeAConventions } from './CyclicTypeAValues.js';

function paritySign(n: number): bigint {
  if (n % 2 === 0) {
    return 1n;
  }

  return -1n;
}

function ennola(p: LaurentPolynomial): LaurentPolynomial {
  return new LaurentPolynomial(
    p.coefficients.map((c, i) => c * paritySign(p.valuation + i)),
    p.valuation,
  );
}

const unitaryConventions: CyclicTypeAConventions = Object.freeze({
  familyName: 'unitary',
  frobeniusScalar: -1,
  transformPolynomial: (value: LaurentPolynomial, degree: number): LaurentPolynomial => {
    if (degree > 2) {
      return ennola(value);
    }

    return value;
  },
  unipotentRowTransform: (partition: readonly number[], degree: number) => {
    if (degree <= 2) {
      return (value: LaurentPolynomial): LaurentPolynomial => value;
    }

    const exponent =
      (degree * (degree - 1)) / 2 -
      partition.reduce((sum, part) => sum + (part * (part - 1)) / 2, 0);
    const sign = paritySign(exponent);

    return (value: LaurentPolynomial): LaurentPolynomial => ennola(value).mul(sign);
  },
  characterName: unitaryCharacterName,
});

/** Select a unitary value capability from the full root datum and normalized diagram action. */
export function unitaryProvider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  if (!coset) {
    throw new RangeError('A unitary provider requires a Frobenius coset');
  }

  const indices = group.components[0].indices;

  if (!indices.every((r, i) => coset.phi[r] === indices[indices.length - 1 - i])) {
    if (indices.every((r) => coset.phi[r] === r)) {
      return typeAProvider(group, characteristic);
    }

    throw new RangeError('Type-A values require the split or unitary diagram action');
  }

  const geometricClasses = new TypeAUnipotentFamily(group, characteristic).geometricClasses;

  return cyclicTypeAFamily(group, characteristic, geometricClasses, unitaryConventions);
}
