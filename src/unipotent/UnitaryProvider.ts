// Unitary Springer conventions follow MIT Chevie.jl Ucl.jl and weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { partitionName } from './PartitionNames.js';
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

// Split a beta set of even length into its even/odd runners. Removing each
// runner's staircase gives the 2-quotient; the charge gives the triangular core.
function unitaryCharacterName(partition: readonly number[]): string {
  const n = partition.reduce((a, b) => a + b, 0);

  if (n <= 2) {
    return partitionName(partition);
  }

  let length = partition.length;

  if (length % 2 !== 0) {
    length++;
  }

  const runners: number[][] = [[], []];

  for (let i = 0; i < length; i++) {
    const value = (partition[i] ?? 0) + length - i - 1;

    runners[value % 2].push(Math.floor(value / 2));
  }

  const charge = runners[0].length - runners[1].length;
  let core = -charge;

  if (charge > 0) {
    core = charge - 1;
  }

  const quotient = runners.map((r) => r.map((x, i) => x - r.length + i + 1).filter((x) => x !== 0));

  if (core % 2 === 0) {
    quotient.reverse();
  }

  const size = (core * (core + 1)) / 2,
    rank = (n - size) / 2;

  // CHEVIE normalizes the C2 relative root orientation to B2. Its root
  // interchange swaps the two corresponding linear character labels.
  if (core === 0 && rank === 2) {
    if (quotient[0].length === 2) {
      quotient[0] = [];
      quotient[1] = [2];
    } else if (quotient[0].length === 0 && quotient[1][0] === 2) {
      quotient[0] = [1, 1];
      quotient[1] = [];
    }
  }

  let relative = quotient.map(partitionName).join('.');

  if (rank === 1) {
    if (quotient[0].length === 0) {
      relative = '11';
    } else {
      relative = '2';
    }
  }

  if (size <= 1) {
    return relative;
  }

  const cuspidal = `^2A${size - 1}`;

  if (rank === 0) {
    return cuspidal;
  }

  return `${cuspidal}:${relative}`;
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
