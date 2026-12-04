// Type A Green and unipotent conventions follow Chevie.jl src/Ucl.jl and
// src/tbl/weyla.jl (MIT), Copyright (c) 2025 Jean Michel and contributors.
import { cyclicTypeAFamily, type CyclicTypeAConventions } from './CyclicTypeAValues.js';
import { partitionName } from './PartitionNames.js';
import { gcd, safeNumber } from '../algebra/Rational.js';
import type { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import type { Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { integerPartitions, partitionStatistic } from './SymmetricCharacters.js';
import { typeAValueData } from './TypeAValues.js';
import { TypeARankOneValues } from './TypeARankOneValues.js';
import {
  RationalValueProvider,
  type UnipotentFamily,
  type UnipotentClass,
} from './UnipotentFamily.js';
import type { FiniteField } from './FiniteField.js';

/**
 * Split type A: partitions of n=semisimpleRank+1 label geometric classes.
 * dimBu=sum_i i*partition[i], dimension=2*(N-dimBu), and the component group
 * is the prime-to-p part of gcd(partition, |torsion(X/Q)|). Field-selected values
 * for disconnected centers use the shared cyclic type-A capability.
 * The first character partition labels Steinberg and the last labels the trivial character.
 */
export class TypeAUnipotentFamily extends RationalValueProvider implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly dimBu: readonly number[];
  readonly classDimensions: readonly number[];
  private readonly connectedCenter: boolean;

  /**
   * Select geometric partitions and isogeny-dependent component groups without computing values.
   * The torsion in X/rootLattice encodes the finite central character group. In characteristic p,
   * only its prime-to-p part contributes to the reduced geometric component group.
   */
  constructor(group: RootDatum, characteristic: number = 0) {
    super();
    this.connectedCenter = group.rootLattice.quotient.torsion.length === 0;
    let center = group.rootLattice.quotient.torsion.reduce((a, b) => a * b, 1n);

    if (characteristic > 1) {
      const p = BigInt(characteristic);

      while (center % p === 0n) {
        center /= p;
      }
    }

    const n = group.semisimpleRank + 1;
    this.classPartitions = this.characterPartitions = this.torusPartitions = integerPartitions(n);
    this.dimBu = Object.freeze(this.classPartitions.map(partitionStatistic));
    this.classDimensions = Object.freeze(this.dimBu.map((b) => n * (n - 1) - 2 * b));
    this.geometricClasses = Object.freeze(
      this.classPartitions.map((partition, i) =>
        Object.freeze({
          partition,
          name: partitionName(partition),
          dimension: this.classDimensions[i],
          dimBu: this.dimBu[i],
          componentGroupOrder: safeNumber(partition.reduce((a, b) => gcd(a, BigInt(b)), center)),
        }),
      ),
    );
    this.rationalClasses = Object.freeze(
      this.classPartitions.map((_, i) => Object.freeze([i, 0] as const)),
    );
    this.columnNames =
      this.greenRowNames =
      this.unipotentRowNames =
        Object.freeze(this.classPartitions.map((p) => p.join('')));
    Object.freeze(this);
  }

  private values() {
    if (!this.connectedCenter) {
      throw new RangeError('Green tables currently require a connected center');
    }

    return typeAValueData(this.classPartitions[0].reduce((a, b) => a + b, 0));
  }

  get green(): readonly (readonly LaurentPolynomial[])[] {
    return this.values().green;
  }

  get unipotent(): readonly (readonly LaurentPolynomial[])[] {
    return this.values().unipotent;
  }

  get classSizes(): readonly LaurentPolynomial[] {
    return this.values().classSizes;
  }

  table(kind: 'green' | 'unipotent'): readonly (readonly LaurentPolynomial[])[] {
    return this[kind];
  }

  residue(): undefined {
    return undefined;
  }

  validateField(_field: FiniteField): void {}
}

const splitConventions: CyclicTypeAConventions = Object.freeze({
  familyName: 'split type A',
  frobeniusScalar: 1,
  transformPolynomial: (value: LaurentPolynomial): LaurentPolynomial => value,
  unipotentRowTransform:
    () =>
    (value: LaurentPolynomial): LaurentPolynomial =>
      value,
  characterName: partitionName,
});

/**
 * Keep type-A geometric records and select field-dependent cyclic values for a disconnected center.
 * The rank-one C1 adapter retains its published row labels and scalar requirements.
 * Selection uses the integral root quotient, so central tori and basis changes retain
 * the same isogeny behavior. Class-only queries stay lazy.
 */
export function typeAProvider(group: RootDatum, characteristic: number): UnipotentFamily {
  const family = new TypeAUnipotentFamily(group, characteristic);

  if (group.rootLattice.quotient.torsion.length === 0) {
    return family;
  }

  if (group.semisimpleRank !== 1) {
    return cyclicTypeAFamily(group, characteristic, family.geometricClasses, splitConventions);
  }

  let values: TypeARankOneValues | undefined;

  return Object.freeze({
    geometricClasses: family.geometricClasses,
    specializationCharacteristic: (field: FiniteField): number | undefined => {
      if (field.characteristic === 2) {
        return 2;
      }

      return undefined;
    },
    valueProvider: () =>
      (values ??= new TypeARankOneValues(group, characteristic, family.characterPartitions)),
  });
}
