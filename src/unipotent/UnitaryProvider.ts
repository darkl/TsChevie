// Unitary Springer conventions follow MIT Chevie.jl Ucl.jl and weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../algebra/RationalLaurentPolynomial.js';
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import { gcd, safeNumber } from '../algebra/Rational.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import type { SquareRootLaurentPolynomial } from '../algebra/SquareRootLaurentPolynomial.js';
import type { FiniteField } from './FiniteField.js';
import {
  RationalValueProvider,
  type UnipotentFamily,
  type UnipotentValueProvider,
} from './UnipotentFamily.js';
import { TypeAUnipotentFamily, typeAProvider } from './TypeAProvider.js';
import { integerPartitions, partitionStatistic } from './SymmetricCharacters.js';
import { typeAValueData } from './TypeAValues.js';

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

function partitionName(parts: readonly number[]): string {
  if (parts.some((x) => x >= 10)) {
    return `(${parts.join(',')})`;
  }

  return parts.join('');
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

interface UnitarySeries {
  readonly order: number;
  readonly exponent: number;
  readonly degree: number;
  readonly partitions: Matrix;
}

/** Unitary cyclic-center descent, with all scalar tables supplied by the existing type-A kernel. */
class UnitaryValues extends RationalValueProvider implements UnipotentValueProvider {
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly fieldBranch?: bigint;
  private readonly componentOrders: readonly number[];
  private readonly series: readonly UnitarySeries[];
  private readonly degree: number;
  private readonly effectiveCenter: number;
  private readonly center: number;
  private readonly twisted: boolean;

  constructor(group: RootDatum, characteristic: number, field?: FiniteField) {
    super();
    this.degree = group.semisimpleRank + 1;
    this.twisted = this.degree > 2;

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

    this.effectiveCenter = safeNumber(gcd(center, q + 1n));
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

    const series: UnitarySeries[] = [];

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
    this.unipotentRowNames = Object.freeze(this.characterPartitions.map(unitaryCharacterName));
    Object.freeze(this);
  }

  get classSizes(): readonly ValuePolynomial[] {
    const sizes = typeAValueData(this.degree).classSizes.map((p) => {
      if (this.twisted) {
        return ennola(p);
      }

      return p;
    });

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
          let value = row[column];

          if (this.twisted && s.degree > 2) {
            value = ennola(value);
          }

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

  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    if (kind === 'green') {
      return this.exactTable(kind).map((row) => row.map((p) => p.toRationalPolynomial()));
    }

    const data = typeAValueData(this.degree).unipotent;

    return Object.freeze(
      data.map((row, i) => {
        const partition = this.characterPartitions[i];
        const A =
          (this.degree * (this.degree - 1)) / 2 -
          partition.reduce((s, x) => s + (x * (x - 1)) / 2, 0);

        return Object.freeze(
          this.rationalClasses.map(([c]) => {
            if (this.twisted) {
              return ennola(row[c]).mul(paritySign(A));
            }

            return row[c];
          }),
        );
      }),
    );
  }

  override squareRootTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    return this.exactTable(kind).map((row) => row.map((p) => p.toSquareRootPolynomial()));
  }

  residue(): undefined {
    return undefined;
  }

  validateField(field: FiniteField): void {
    if (safeNumber(gcd(BigInt(this.center), field.q + 1n)) !== this.effectiveCenter) {
      throw new RangeError(
        'Field selects a different unitary central-character branch; request a table with fieldSize for that branch',
      );
    }
  }
}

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
  const cache = new Map<bigint, UnitaryValues>();

  return Object.freeze({
    geometricClasses,
    specializationCharacteristic: (field: FiniteField): number => field.characteristic,
    valueProvider: (field?: FiniteField): UnitaryValues => {
      const key = field?.q ?? 1n;
      let values = cache.get(key);

      if (!values) {
        values = new UnitaryValues(group, characteristic, field);
        cache.set(key, values);
      }

      return values;
    },
  });
}
