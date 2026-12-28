import {
  CyclotomicHalfPolynomial as Poly,
  type CyclotomicRadicalValue,
} from '../../../algebra/CyclotomicHalfPolynomial.js';
import { q, ZERO, ONE, LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import {
  multiply,
  transpose,
  identity,
  equalMatrices,
  type Matrix,
} from '../../../algebra/Matrix.js';
import { integer, Rational } from '../../../algebra/Rational.js';
import { moduloOne } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { rootOfUnity } from './EigenvalueSpecialization.js';

/** Polynomial numerator and scalar denominator of (qD−I)⁻¹ for a finite order D. */
export function inversePencil(D: Matrix): {
  readonly denominator: LaurentPolynomial;
  readonly numerator: LaurentPolynomial[][];
} {
  if (D.length === 0) {
    return { denominator: ONE, numerator: [] };
  }
  const I = identity(D.length);
  let power = I;
  const numerator = I.map((r) => r.map(() => ZERO));
  let e = 0;
  do {
    for (const [i, row] of power.entries()) {
      for (const [j, a] of row.entries()) {
        numerator[i][j] = numerator[i][j].add(LaurentPolynomial.of(a).shift(e));
      }
    }
    power = multiply(power, D);
    e++;
  } while (!equalMatrices(power, I));
  return { denominator: q.pow(e).sub(1), numerator };
}

type Columns = readonly (readonly LaurentPolynomial[])[];

/**
 * Pair dual and ordinary chart numerators as Xᵗ(qD−I)AY. The dual lift
 * defines an integral weight on the torus with return D, and A carries
 * the point into that torus. The charts retain their own denominators.
 */
export function torusPhaseNumerator(
  X: Columns,
  Y: Columns,
  D: Matrix,
  A: Matrix,
): LaurentPolynomial[][] {
  const DA = multiply(D, A);
  const points = transpose(Y);
  return transpose(X).map((x) =>
    points.map((y) => {
      let entry = ZERO;
      for (const [i, a] of x.entries()) {
        for (const [j, b] of y.entries()) {
          entry = entry.add(a.mul(q.mul(DA[i][j]).sub(A[i][j])).mul(b));
        }
      }
      return entry;
    }),
  );
}

type Entry = LaurentPolynomial | Poly;
type Residues = readonly (number | bigint)[];
interface PolynomialChart<P extends Entry = Entry> {
  readonly numerator: readonly (readonly P[])[];
  readonly denominator: P;
}

/** The constant term has zero phase, including when both parameters are fixed. */
export function constantPhase<P extends Entry>(
  height: number,
  width: number,
  zero: P,
  one: P,
): PolynomialChart<P> {
  const numerator = freezePolynomialMatrix(
    Array.from({ length: height }, () => Array<P>(width).fill(zero)),
  );
  return Object.freeze({ numerator, denominator: one });
}

/** Append one cyclic factor to an affine phase. Its exponent is
 * (a + step k)(b + step j) / period in the two new digits.
 * The offsets encode the central congruences on a coupled lift. */
export function appendCyclicPhase(
  t: PolynomialChart<LaurentPolynomial>,
  period: LaurentPolynomial,
  a: number = 0,
  b: number = 0,
  step: number = 1,
): PolynomialChart<LaurentPolynomial> {
  const k = t.numerator.length;
  const l = t.numerator[0].length;
  const numerator = Array.from({ length: k + 1 }, (_, i) =>
    Array.from({ length: l + 1 }, (_, j) => {
      const left = Number(i === 0) * a + Number(i === k) * step;
      const right = Number(j === 0) * b + Number(j === l) * step;
      return (t.numerator[i]?.[j] ?? ZERO).mul(period).add(t.denominator.mul(left * right));
    }),
  );
  return Object.freeze({
    numerator: freezePolynomialMatrix(numerator),
    denominator: t.denominator.mul(period),
  });
}

/** Homogeneous coordinates for an affine Smith chart, including its translation. */
export function affineColumn(values: Residues): bigint[] {
  return [1n, ...values.map(integer)];
}

interface PhaseTerm {
  readonly coefficient: Poly;
  readonly theta: PolynomialChart<LaurentPolynomial>;
}

/**
 * Collect equal formal phases before specialising either marked point.
 * Distinct transporters contribute with multiplicity. Order of first
 * occurrence is preserved, and exact cancellations leave no zero terms.
 */
export class TorusSum {
  private readonly entries = new Map<string, PhaseTerm>();

  /** Add an entire orbit contribution with its Laurent denominator. */
  add(coefficient: Poly, theta: PhaseTerm['theta']): void {
    if (coefficient.isZero) {
      return;
    }
    const key = theta.denominator + '|' + theta.numerator.join(';');
    const previous = this.entries.get(key);
    if (previous !== undefined) {
      coefficient = coefficient.add(previous.coefficient);
    }
    if (coefficient.isZero) {
      this.entries.delete(key);
    } else {
      this.entries.set(key, Object.freeze({ coefficient, theta }));
    }
  }

  /** Return the exact collected terms with their original charts. */
  terms(): readonly PhaseTerm[] {
    return Object.freeze([...this.entries.values()]);
  }
}

/** Make the rows and the containing polynomial matrix immutable. */
export function freezePolynomialMatrix<P extends Entry>(
  rows: readonly (readonly P[])[],
): readonly (readonly P[])[] {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

/** Evaluate one integral row of a chart, torus action or pairing at a valid field size. */
export function torusRowValue(
  row: readonly Entry[],
  size: number | bigint,
  column: readonly bigint[],
): bigint {
  return row.reduce((sum, p, i) => sum + p.evaluate(size).toBigInt() * column[i], 0n);
}

/** Apply a rational coordinate chart in the ambient lattice, before reduction modulo one. */
export function torusCoordinates(
  chart: PolynomialChart,
  size: number | bigint,
  column: readonly bigint[],
): Rational[] {
  const denominator = chart.denominator.evaluate(size).toBigInt();
  return chart.numerator.map((row) => new Rational(torusRowValue(row, size, column), denominator));
}

/** Pair two validated columns as kᵗNj/d. Return turns so even large torus orders stay rational. */
export function torusTurns(
  phase: PolynomialChart,
  size: number | bigint,
  k: readonly bigint[],
  j: readonly bigint[],
): Rational {
  const numerator = phase.numerator.reduce(
    (sum, row, i) => sum + k[i] * torusRowValue(row, size, j),
    0n,
  );
  return moduloOne(new Rational(numerator, phase.denominator.evaluate(size).toBigInt()));
}

/** Exact specialization of a sum of torus characters with Green coefficients. */
export interface TorusEvaluation {
  /**
   * Evaluate only the torus phases at an admissible field size. The coefficients remain formal.
   * Supply character residues first and class residues second. Use an empty tuple for a fixed label.
   * @throws RangeError if the field or either tuple lies outside its domain, even for an empty sum.
   */
  polynomialValue(fieldSize: number | bigint, character?: Residues, eigenvalues?: Residues): Poly;
  /**
   * Evaluate both torus phases and coefficients at the given prime power.
   * Uses the same parameter order and domain checks as polynomialValue.
   */
  specialize(
    fieldSize: number | bigint,
    character?: Residues,
    eigenvalues?: Residues,
  ): CyclotomicRadicalValue;
}

// A fixed G₂ or Ree label contributes a single constant column.
function cyclicColumn(values: Residues): bigint[] {
  if (values.length === 0) {
    return [1n];
  }
  return values.map(integer);
}

/** Check both parameter domains even for a zero expression, then pair each exponent with its coefficient. */
export function torusEvaluation(
  terms: Iterable<{ readonly coefficient: Poly; readonly theta: PolynomialChart }>,
  validate: (size: number | bigint, character: Residues, eigenvalues: Residues) => void,
  coordinates: (values: Residues) => readonly bigint[] = cyclicColumn,
): TorusEvaluation {
  function polynomialValue(
    size: number | bigint,
    character: Residues = [],
    eigenvalues: Residues = [],
  ): Poly {
    validate(size, character, eigenvalues);
    const k = coordinates(character);
    const j = coordinates(eigenvalues);
    let total = Poly.of(ZERO);
    for (const { coefficient, theta } of terms) {
      total = total.add(coefficient.scale(rootOfUnity(torusTurns(theta, size, k, j))));
    }
    return total;
  }

  return {
    polynomialValue,
    specialize(size: number | bigint, k?: Residues, j?: Residues): CyclotomicRadicalValue {
      return polynomialValue(size, k, j).evaluate(size);
    },
  };
}
