// Type A Green and unipotent conventions follow Chevie.jl src/Ucl.jl and
// src/tbl/weyla.jl (MIT), Copyright (c) 2025 Jean Michel and contributors.
import { cyclicTypeAFamily, type CyclicTypeAConventions } from './CyclicTypeAValues.js';
import {
  ordinaryOrthogonalAmbient,
  orthogonalRootClassPermutation,
} from '../type-d/OrthogonalClassActions.js';
import { typeAStandardLevi } from '../levi/shared/TypeALevi.js';
import { partitionName } from '../classical/characters/PartitionNames.js';
import { cyclicTypeACenter, cyclicTypeAComponentNames } from './CyclicTypeAData.js';
import { typeAClassMetadata } from './TypeAClassMetadata.js';
import { gcd, safeNumber } from '../../algebra/Rational.js';
import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../algebra/Matrix.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import {
  integerPartitions,
  partitionStatistic,
} from '../classical/characters/SymmetricCharacters.js';
import { typeAValueData } from './TypeAValues.js';
import { TypeARankOneValues } from './TypeARankOneValues.js';
import {
  RationalValueProvider,
  type UnipotentFamily,
  type RootedTypeAClassParameters,
  type UnipotentClass,
  type UnipotentClassMetadata,
} from '../UnipotentFamily.js';
import type { FiniteField } from '../FiniteField.js';

/**
 * Split type A: partitions of n=semisimpleRank+1 label geometric classes.
 * dimBu=sum_i i*partition[i], dimension=2*(N-dimBu), and the component group
 * is the prime-to-p part of gcd(partition, |torsion(X/Q)|). Field-selected values
 * for disconnected centers use the shared cyclic type-A capability.
 * The first character partition labels Steinberg and the last labels the trivial character.
 */
export class TypeAUnipotentFamily extends RationalValueProvider implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly typeAClassParameters: RootedTypeAClassParameters;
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
  private readonly center: number;
  private readonly metadataCache = new Map<number, UnipotentClassMetadata>();

  /**
   * Select geometric partitions and isogeny-dependent component groups without computing values.
   * The torsion in X/rootLattice encodes the finite central character group. In characteristic p,
   * only its prime-to-p part contributes to the reduced geometric component group.
   * metadataFrobenius selects split or unitary descent without changing the geometry.
   */
  constructor(
    private readonly group: RootDatum,
    characteristic: number = 0,
    private readonly metadataFrobenius: 1 | -1 = 1,
  ) {
    super();
    this.connectedCenter = group.rootLattice.quotient.torsion.length === 0;
    const center = cyclicTypeACenter(group, characteristic);
    this.center = safeNumber(center);

    const n = group.semisimpleRank + 1;
    this.classPartitions = this.characterPartitions = this.torusPartitions = integerPartitions(n);
    this.dimBu = Object.freeze(this.classPartitions.map(partitionStatistic));
    this.classDimensions = Object.freeze(this.dimBu.map((b) => n * (n - 1) - 2 * b));
    this.geometricClasses = Object.freeze(
      this.classPartitions.map((partition, i) => {
        const order = safeNumber(partition.reduce((a, b) => gcd(a, BigInt(b)), center));
        const names = cyclicTypeAComponentNames(order);

        return Object.freeze({
          partition,
          name: partitionName(partition),
          dimension: this.classDimensions[i],
          dimBu: this.dimBu[i],
          componentGroupOrder: order,
          componentClassNames: names.classes,
          componentCharacterNames: names.characters,
        });
      }),
    );
    const roots = Object.freeze([...group.components[0].indices]);
    this.typeAClassParameters = Object.freeze(
      this.geometricClasses.map((cl) =>
        Object.freeze([Object.freeze({ rootIndices: roots, partition: cl.partition })]),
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

  /** Descend chain automorphisms on Jordan partitions, or certify an isometry on a vector lattice. */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    if (this.connectedCenter) {
      // Contragredience preserves Jordan sizes. There is one rational label
      // per partition, also on the unitary form.
      const chain = this.group.components[0].indices;
      if (
        chain.every((r, i) => rootPermutation[r] === r) ||
        chain.every((r, i) => rootPermutation[r] === chain[chain.length - i - 1])
      ) {
        return Object.freeze(this.geometricClasses.map((_, i) => i));
      }
      return undefined;
    }
    if (field.characteristic === 2 || !ordinaryOrthogonalAmbient(ambient)) {
      return undefined;
    }

    const columns = this.classMetadataAt(field).rationalClasses;
    if (columns === undefined) {
      return undefined;
    }
    return orthogonalRootClassPermutation(
      this.group,
      rootPermutation,
      this.geometricClasses,
      columns,
    );
  }

  /** Type-A ordinary row labels depend on the Weyl coset, independently of q. */
  symbolicOrdinaryGreenRow(word: readonly number[]): number {
    return this.ordinaryGreenRow(word);
  }

  /** Locate the ordinary Weyl coset class on the caller's oriented A-chain. */
  ordinaryGreenRow(word: readonly number[]): number {
    const chain = typeAStandardLevi(this.group, []).chain;
    const permutation = Array.from({ length: chain.length + 1 }, (_, i) => i);
    for (const root of word) {
      const i = chain.indexOf(root);
      if (i < 0) {
        throw new RangeError('A type-A Green word must use this factor’s simple roots');
      }
      [permutation[i], permutation[i + 1]] = [permutation[i + 1], permutation[i]];
    }

    // On a nontrivial unitary diagram the ordinary row is labelled by
    // the cycle type of w w0. The table already carries the q -> -q
    // substitution. A1 keeps its root-trivial axis for either field branch.
    if (this.metadataFrobenius === -1 && chain.length > 1) {
      permutation.reverse();
    }

    const seen = new Set<number>();
    const cycles: number[] = [];
    for (let i = 0; i < permutation.length; i++) {
      if (seen.has(i)) {
        continue;
      }
      let length = 0;
      let j = i;
      while (!seen.has(j)) {
        seen.add(j);
        length++;
        j = permutation[j];
      }
      cycles.push(length);
    }
    cycles.sort((a, b) => b - a);
    const row = this.torusPartitions.findIndex((p) => p.join(',') === cycles.join(','));
    if (row < 0) {
      throw new Error('An ordinary type-A class must occur in the Green partition axis');
    }
    return row;
  }

  private metadata(center: number) {
    let result = this.metadataCache.get(center);

    if (result === undefined) {
      let covers: UnipotentClassMetadata['closureCovers'] | undefined;

      // Closures depend on the geometry, so the first computed field branch
      // supplies them to later branches without constructing another catalog.
      for (const previous of this.metadataCache.values()) {
        covers = previous.closureCovers;
        break;
      }

      result = typeAClassMetadata(
        this.group,
        this.geometricClasses,
        center,
        covers,
        this.metadataFrobenius,
      );
      this.metadataCache.set(center, result);
    }

    return result;
  }

  /** Formal q=1 Springer catalog, dominance covers and rational labels; geometry stays unchanged. */
  get classMetadata(): UnipotentClassMetadata {
    return this.metadata(safeNumber(gcd(BigInt(this.center), 1n - BigInt(this.metadataFrobenius))));
  }

  /** Select F-fixed central characters and rational quotient labels, preserving geometric indices. */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    return this.metadata(
      safeNumber(gcd(BigInt(this.center), field.q - BigInt(this.metadataFrobenius))),
    );
  }

  /** Count C_a/(q-epsilon)C_a in each full geometric group, with split/unitary epsilon=1/-1. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    return Object.freeze(
      this.geometricClasses.map((c) =>
        safeNumber(gcd(BigInt(c.componentGroupOrder), field.q - BigInt(this.metadataFrobenius))),
      ),
    );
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
 * Attach pure type-A class metadata to a scalar/field-specific value adapter.
 * Metadata remains lazy; selecting a value capability reads neither the
 * Springer catalog nor closure covers. Both capabilities share geometric records.
 */
export function withTypeAMetadata(
  family: TypeAUnipotentFamily,
  values: UnipotentFamily,
): UnipotentFamily {
  return Object.freeze({
    ...values,
    ordinaryGreenRow: (word: readonly number[]): number => family.ordinaryGreenRow(word),
    symbolicOrdinaryGreenRow: (word: readonly number[]): number => family.ordinaryGreenRow(word),
    rationalClassPermutation: family.rationalClassPermutation.bind(family),
    typeAClassParameters: family.typeAClassParameters,
    get classMetadata(): UnipotentClassMetadata {
      return family.classMetadata;
    },
    classMetadataAt: (field: FiniteField): UnipotentClassMetadata => family.classMetadataAt(field),
    rationalClassCounts: (field: FiniteField): readonly number[] =>
      family.rationalClassCounts(field),
  });
}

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
    return withTypeAMetadata(
      family,
      cyclicTypeAFamily(group, characteristic, family.geometricClasses, splitConventions),
    );
  }

  let values: TypeARankOneValues | undefined;

  return withTypeAMetadata(
    family,
    Object.freeze({
      geometricClasses: family.geometricClasses,
      specializationCharacteristic: (field: FiniteField): number | undefined => {
        if (field.characteristic === 2) {
          return 2;
        }

        return undefined;
      },
      valueProvider: () =>
        (values ??= new TypeARankOneValues(group, characteristic, family.characterPartitions)),
    }),
  );
}
