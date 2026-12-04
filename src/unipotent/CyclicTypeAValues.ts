// Cyclic type-A Springer conventions follow MIT Chevie.jl Ucl.jl, weyla.jl and weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { partitionName } from './PartitionNames.js';
import { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import type { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../algebra/RationalLaurentPolynomial.js';
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import { gcd, safeNumber } from '../algebra/Rational.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { SquareRootLaurentPolynomial } from '../algebra/SquareRootLaurentPolynomial.js';
import type { FiniteField } from './FiniteField.js';
import {
  RationalValueProvider,
  type UnipotentFamily,
  type UnipotentValueProvider,
  type UnipotentClass,
} from './UnipotentFamily.js';
import { integerPartitions, partitionStatistic } from './SymmetricCharacters.js';
import { typeAValueData } from './TypeAValues.js';

/** Family operations for a common cyclic-component assembly, with a formal field variable. */
export interface CyclicTypeAConventions {
  readonly familyName: 'split type A' | 'unitary';
  /** q-power descent for split A, or minus-q descent for a unitary graph action. */
  readonly frobeniusScalar: 1 | -1;
  /** Relative Weyl polynomial convention, also used for geometric class sizes. */
  readonly transformPolynomial: (value: LaurentPolynomial, degree: number) => LaurentPolynomial;
  /** Fix a character row's Ennola normalization before expanding its rational columns. */
  readonly unipotentRowTransform: (
    partition: readonly number[],
    degree: number,
  ) => (value: LaurentPolynomial) => LaurentPolynomial;
  readonly characterName: (partition: readonly number[]) => string;
}

function phaseName(order: number, exponent: number): string {
  const d = Number(gcd(BigInt(order), BigInt(exponent)));
  const n = order / d,
    k = exponent / d;

  if (n === 1) {
    return '1';
  }

  if (n === 2) {
    return '-1';
  }

  if (k === 1) {
    return `E${n}`;
  }

  return `E${n}^${k}`;
}

interface CyclicTypeASeries {
  readonly order: number;
  readonly exponent: number;
  readonly degree: number;
  readonly partitions: Matrix;
}

/**
 * Cyclic-center descent for split and unitary A, using one exact relative type-A computation.
 * Primitive central characters of order d use partitions of n/d. Their Green block is
 * q^((n-n/d)/2) times the reduced block, with column factor q^((d-1)*b(mu)) and
 * the cyclic component character. Unipotent restrictions use the principal block.
 */
export class CyclicTypeAValues extends RationalValueProvider implements UnipotentValueProvider {
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly fieldBranch?: bigint;
  private readonly componentOrders: readonly number[];
  private readonly series: readonly CyclicTypeASeries[];
  private readonly degree: number;
  private readonly effectiveCenter: number;
  private readonly center: number;

  /**
   * Select F-fixed cyclic components and their primitive-character series without factoring values.
   * The prime-to-p geometric center comes from torsion(X/Q); q-epsilon selects its rational
   * quotient, with epsilon=1 for split A and -1 for unitary A. An omitted field uses q=1.
   */
  constructor(
    group: RootDatum,
    characteristic: number,
    private readonly conventions: CyclicTypeAConventions,
    field?: FiniteField,
  ) {
    super();
    this.degree = group.semisimpleRank + 1;

    let center = group.rootLattice.quotient.torsion.reduce((a, b) => a * b, 1n);

    if (characteristic > 1) {
      while (center % BigInt(characteristic) === 0n) {
        center /= BigInt(characteristic);
      }
    }

    this.center = safeNumber(center);

    let q = 1n;

    if (field) {
      q = field.q;
      this.fieldBranch = q;
    }

    this.effectiveCenter = safeNumber(gcd(center, q - BigInt(conventions.frobeniusScalar)));
    this.characterPartitions = integerPartitions(this.degree);
    this.componentOrders = Object.freeze(
      this.characterPartitions.map((p) =>
        p.reduce((a, b) => Number(gcd(BigInt(a), BigInt(b))), this.effectiveCenter),
      ),
    );
    this.rationalClasses = Object.freeze(
      this.characterPartitions.flatMap((_, c) =>
        Array.from({ length: this.componentOrders[c] }, (_, a) => Object.freeze([c, a] as const)),
      ),
    );
    this.classPartitions = freezeMatrix(
      this.rationalClasses.map(([c]) => this.characterPartitions[c]),
    );
    this.columnNames = Object.freeze(
      this.rationalClasses.map(([c, a]) => {
        const order = this.componentOrders[c],
          name = partitionName(this.characterPartitions[c]);

        if (order === 1) {
          return name;
        }

        if (order === 2) {
          if (a === 0) {
            return `${name}(11)`;
          }

          return `${name}(2)`;
        }

        return `${name}(${phaseName(order, a)})`;
      }),
    );

    const series: CyclicTypeASeries[] = [];

    for (let d = 1; d <= this.effectiveCenter; d++) {
      if (this.effectiveCenter % d !== 0) {
        continue;
      }

      for (let k = 0; k < d; k++) {
        if (gcd(BigInt(k), BigInt(d)) !== 1n) {
          continue;
        }

        series.push({
          order: d,
          exponent: k,
          degree: this.degree / d,
          partitions: integerPartitions(this.degree / d),
        });
      }
    }

    this.series = Object.freeze(series.map((s) => Object.freeze(s)));
    this.torusPartitions = freezeMatrix(
      series.flatMap((s) =>
        s.partitions.map((p) => {
          if (s.degree === 1) {
            return [];
          }

          return p;
        }),
      ),
    );
    this.greenRowNames = Object.freeze(
      series.flatMap((s) =>
        s.partitions.map((p) => {
          let name = 'cuspidal';

          if (s.degree > 1) {
            name = p.join('');
          }

          if (s.order === 1) {
            return name;
          }

          return `order${s.order}^${s.exponent}:${name}`;
        }),
      ),
    );
    this.unipotentRowNames = Object.freeze(this.characterPartitions.map(conventions.characterName));
    Object.freeze(this);
  }

  /** Divide each connected-center class-size polynomial by its surviving rational multiplicity. */
  get classSizes(): readonly ValuePolynomial[] {
    const sizes = typeAValueData(this.degree).classSizes.map((polynomial) =>
      this.conventions.transformPolynomial(polynomial, this.degree),
    );

    return Object.freeze(
      this.rationalClasses.map(([c]) => {
        const value = new RationalLaurentPolynomial(sizes[c], BigInt(this.componentOrders[c]));

        if (value.denominator === 1n) {
          return value.numerator;
        }

        return value;
      }),
    );
  }

  /** Expand primitive-character Green blocks on rational classes, retaining roots of unity and half-powers. */
  override exactTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly CyclotomicHalfPolynomial[])[] {
    if (kind === 'unipotent') {
      return this.table(kind).map((row) => row.map(CyclotomicHalfPolynomial.of));
    }

    const zero = new CyclotomicHalfPolynomial([]);
    const rows = this.series.flatMap((s) => {
      const values = typeAValueData(s.degree).green;

      return values.map((row) =>
        this.rationalClasses.map(([c, a]) => {
          const partition = this.characterPartitions[c];

          if (partition.some((x) => x % s.order !== 0)) {
            return zero;
          }

          const reduced = partition.map((x) => x / s.order);
          const column = s.partitions.findIndex(
            (p) => p.length === reduced.length && p.every((x, i) => x === reduced[i]),
          );
          const value = this.conventions.transformPolynomial(row[column], s.degree);

          // Changing dim B_u from b(mu) to d*b(mu) changes the column scale;
          // the cuspidal Levi contributes its independent (n-n/d)/2 shift.
          const shift = (s.order - 1) * partitionStatistic(reduced) + (this.degree - s.degree) / 2;
          const phase = CyclotomicNumber.rootOfUnity(s.order, s.exponent * a);

          return CyclotomicHalfPolynomial.of(value).shift(shift).scale(phase);
        }),
      );
    });

    return Object.freeze(rows.map((row) => Object.freeze(row)));
  }

  /** Return rational unipotent restrictions or a checked rational conversion of Green entries. */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    if (kind === 'green') {
      return this.exactTable(kind).map((row) => row.map((p) => p.toRationalPolynomial()));
    }

    const data = typeAValueData(this.degree).unipotent;

    return Object.freeze(
      data.map((row, i) => {
        const transform = this.conventions.unipotentRowTransform(
          this.characterPartitions[i],
          this.degree,
        );

        return Object.freeze(this.rationalClasses.map(([c]) => transform(row[c])));
      }),
    );
  }

  /** Retain half-powers when all cyclotomic coefficients are rational; reject larger coefficient fields. */
  override squareRootTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    return this.exactTable(kind).map((row) => row.map((p) => p.toSquareRootPolynomial()));
  }

  /** Cyclic type A branches are determined by fieldSize rather than a G2 residue. */
  residue(): undefined {
    return undefined;
  }

  /** Reject specialization when q-epsilon changes the Frobenius-effective central quotient. */
  validateField(field: FiniteField): void {
    if (
      safeNumber(gcd(BigInt(this.center), field.q - BigInt(this.conventions.frobeniusScalar))) !==
      this.effectiveCenter
    ) {
      throw new RangeError(
        `Field selects a different ${this.conventions.familyName} central-character branch; request a table with fieldSize for that branch`,
      );
    }
  }
}

/**
 * Keep geometric metadata lazy and cache field-selected cyclic value capabilities.
 * Numeric calls select the actual defining characteristic before constructing their class record.
 */
export function cyclicTypeAFamily(
  group: RootDatum,
  characteristic: number,
  geometricClasses: readonly UnipotentClass[],
  conventions: CyclicTypeAConventions,
): UnipotentFamily {
  const cache = new Map<bigint, CyclicTypeAValues>();

  return Object.freeze({
    geometricClasses,
    specializationCharacteristic: (field: FiniteField): number => field.characteristic,
    valueProvider: (field?: FiniteField): CyclicTypeAValues => {
      const key = field?.q ?? 1n;
      let values = cache.get(key);

      if (values === undefined) {
        values = new CyclicTypeAValues(group, characteristic, conventions, field);
        cache.set(key, values);
      }

      return values;
    },
  });
}
