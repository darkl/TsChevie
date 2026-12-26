import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumberInput } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  partitionStatistic,
  partitionCentralizer,
} from '../../../classical/characters/SymmetricCharacters.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { typeAFactorization } from '../../../type-a/TypeAFactorization.js';
import { typeAEnnola } from '../../../type-a/TypeADegrees.js';
import { typeAGreenValue } from '../../../type-a/TypeAGreenValues.js';
import {
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
} from '../../symbolic/SymbolicElements.js';
import { unitaryPhases } from '../../symbolic/signed-cycles/TypeAPrimaryMatching.js';
import { linearCharacterTerms, linearWeylSign } from '../type-a/LinearCharacterExpansion.js';
import { quadraticGaussPower } from '../type-a/LinearTraceGauss.js';
import { linearPhasePolynomial } from '../type-a/OrderedTracePolynomial.js';
import { unitaryRegularSign, unitaryTraceWeight } from '../type-a/UnitaryTraceComponents.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { PairedReturn } from './PairedDomain.js';
import type { PairedSpinClass, PairedSpinPrimary } from './PairedSpinTypes.js';

type Partition = readonly number[];

interface Axis {
  readonly size: number;
  readonly degree: number;
  readonly sign: Sign;
}

function reversal(axis: Axis, cycles: Partition): number {
  let exponent = axis.size - cycles.length;
  if (axis.sign === -1) {
    exponent += Math.floor(axis.size / 2);
  }
  return (-1) ** exponent;
}

// Sign of the last factor of (17.7), before the actual permutation correction.
function hermitian(axis: Axis, partition: Partition): number {
  if (axis.sign === 1) {
    return 1;
  }
  const half = (n: number): number => (n * (n - 1)) / 2;
  return (
    (-1) **
    (partitionStatistic(partition) + half(axis.size) + partition.reduce((s, k) => s + half(k), 0))
  );
}

/** Equation (17.7) on a free target primary, normalized at determinant mark one. */
export function linearTarget(axis: Axis, partition: Partition, cycles: Partition): Polynomial {
  if (partition.some((k) => k % 2 !== 0)) {
    return new Polynomial([]);
  }
  const parts = partition.map((k) => k / 2);
  const value = typeAGreenValue(
    { degree: axis.degree, partition: parts, frobenius: axis.sign },
    cycles,
  );
  return Polynomial.of(value)
    .shift(axis.degree * partitionStatistic(parts))
    .scale(hermitian(axis, parts) * reversal(axis, cycles));
}

// Change variables only after computing the full return-field trace.
function ground(value: Polynomial, degree: number): Polynomial {
  if (degree === 1 || value.isZero) {
    return value;
  }
  const coefficients = Array<CyclotomicNumberInput>(
    (value.coefficients.length - 1) * degree + 1,
  ).fill(0);
  for (const [i, c] of value.coefficients.entries()) {
    coefficients[i * degree] = c;
  }
  return new Polynomial(coefficients, value.valuation * degree);
}

function compressedValue(
  row: PairedReturn,
  primaries: readonly PairedSpinPrimary[],
  shape: readonly Partition[],
  maximumTerms: number,
): Polynomial {
  const values = new Map<string, Rational>();
  const primary = primaries.map(({ degree, phase }, i) => {
    const name = 'x' + i;
    values.set(name, phase);
    let element = symbolicElement(name, { fieldDegree: degree });
    if (row.sign === -1 && degree % 2 !== 0) {
      element = symbolicElement(name, { fieldDegree: 2 * degree, norm: symbolicConstant(1) });
    }
    return { degree, partition: shape[i], element };
  });
  const orbits = primary.map((p) => {
    if (row.sign === -1) {
      return unitaryPhases(p.element, p.degree);
    }
    return Array.from({ length: p.degree }, (_, j) => symbolicFrobenius(p.element, j));
  });
  const terms = linearCharacterTerms(row.smaller, primary, orbits, maximumTerms, row.sign);
  const ordinary = linearPhasePolynomial(terms, row.field.q, values, row.compressed);

  // Lemmas 16.1 and 18.1 allow the determinant of the compressed
  // element to be arbitrary. Use the same normalization as the
  // order-two component of the special-group restriction.
  if (row.sign === 1) {
    const exponent = primaries.reduce((s, f) => s + (f.degree - 1) * f.size, 0);
    const k = primary.reduce((s, f) => s + f.degree * partitionStatistic(f.partition), 0);
    return ordinary
      .mul(quadraticGaussPower(row.field, row.size, row.scale))
      .shift(k)
      .scale((-1) ** exponent);
  }
  const { k, b, half, multiples, constant, regularScalar } = unitaryTraceWeight(
    2 * row.size,
    2,
    primary,
  );
  const sign =
    constant *
    linearWeylSign(row.character, -1) *
    linearWeylSign(row.smaller, -1) *
    (-1) ** (b + k);
  let value = ordinary
    .scale(sign)
    .shift(k + half - multiples)
    .scale(unitaryRegularSign(regularScalar, row.field.q));
  if (regularScalar.quadraticGauss) {
    value = value.mul(quadraticGaussPower(row.field, 1, row.scale));
  }
  return value;
}

// Invert one tensor axis in Proposition 18.3. The ordinary matrix is
// χᵗX. With increasing fibre dimension X is triangular with monomial
// diagonal. Thus only Laurent shifts and character orthogonality are needed.
function inverseAxis(axis: Axis, values: Polynomial[], stride: number): void {
  const { weyl, dimBu, X } = typeAFactorization(axis.size);
  const parts = weyl.partitions;
  const order = parts.map((_, i) => i).sort((a, b) => dimBu[a] - dimBu[b]);
  const width = stride * parts.length;
  const matrix = X.map((row) =>
    row.map((entry) => {
      let value = entry;
      if (axis.sign === -1) {
        value = typeAEnnola(value);
      }
      return integralLeviPolynomialPower(value, axis.degree);
    }),
  );
  for (let base = 0; base < values.length; base += width) {
    for (let j = base; j < base + stride; j++) {
      const solution: Polynomial[] = [];
      for (const [index, k] of order.entries()) {
        const exponent = dimBu[k] * axis.degree;
        let v = values[j + stride * k].shift(-exponent).scale(hermitian(axis, parts[k]));
        for (let t = 0; t < index; t++) {
          const r = order[t];
          if (!matrix[r][k].isZero) {
            v = v.add(solution[r].mul(matrix[r][k]).scale(-1));
          }
        }
        solution[k] = v.shift(-exponent).scale(axis.sign ** dimBu[k]);
      }
      for (const [i, cycles] of parts.entries()) {
        let v = new Polynomial([]);
        for (const [r, row] of weyl.characters.entries()) {
          if (row[i] !== 0n) {
            v = v.add(solution[r].scale(row[i]));
          }
        }
        values[j + stride * i] = v.scale(
          new Rational(reversal(axis, cycles), partitionCentralizer(cycles)),
        );
      }
    }
  }
}

/** One coefficient on the tuple of actual two-block permutations in the Levi centralizer. */
export interface SourceCoefficient {
  readonly cycles: readonly Partition[];
  readonly coefficient: Polynomial;
}

/** Expand a full GL/GU determinant trace on one framed representative per even partition tuple. */
export function sourceCoefficients(
  block: number,
  row: PairedReturn,
  primaries: readonly PairedSpinPrimary[],
  cut: PairedSpinClass['cut'],
  maximumTerms: number,
): readonly SourceCoefficient[] {
  const axes = primaries.map(({ degree, size }): Axis => {
    let sign: Sign = 1;
    if (row.sign === -1 && degree % 2 !== 0) {
      sign = -1;
    }
    return { degree, size, sign };
  });
  const tuples: (readonly Partition[])[] = [];
  const values: Polynomial[] = [];
  function visit(i: number, shape: Partition[]): void {
    if (i < axes.length) {
      for (const partition of typeAFactorization(axes[i].size).weyl.partitions) {
        visit(i + 1, [...shape, partition]);
      }
      return;
    }
    if (values.length >= maximumTerms) {
      throw new RangeError('Paired determinant expansion exceeds maximumTerms');
    }
    const partitions = Object.freeze(shape.map((p) => Object.freeze(p.map((k) => 2 * k))));
    const sign = checkedSign(cut({ block, primaries, partitions }), 'Determinant cut mark');
    values.push(compressedValue(row, primaries, shape, maximumTerms).scale(sign));
    tuples.push(Object.freeze(shape));
  }
  visit(0, []);
  let stride = 1;
  for (const axis of axes.reverse()) {
    inverseAxis(axis, values, stride);
    stride *= typeAFactorization(axis.size).weyl.partitions.length;
  }
  return values.flatMap((value, i) => {
    if (value.isZero) {
      return [];
    }
    return [{ cycles: tuples[i], coefficient: ground(value, row.degree) }];
  });
}
