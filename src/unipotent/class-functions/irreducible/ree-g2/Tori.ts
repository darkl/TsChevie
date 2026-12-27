import { CyclotomicHalfPolynomial as Poly } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import {
  equalMatrices,
  freezeMatrix,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { Rational, integer } from '../../../../algebra/Rational.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import type { ReeG2Frobenius } from '../../../../rootdata/ReeFrobenius.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { reeField } from './Marks.js';

/** Ward's four rational torus types, in order Q−1, Q+1−√(3Q), Q+1, Q+1+√(3Q). */
export type ReeG2TorusName = 'R' | 'V' | 'S' | 'W';
/** Canonical nonnegative cyclic coordinates at an admissible field size. */
export type Residues = readonly (number | bigint)[];
/** Matrix with exact entries in the half-power variable √Q. */
export type ReeG2Matrix = readonly (readonly Poly[])[];

/** One rational Weyl action and the pairing with its translate of a torus point. */
export interface ReeG2Action {
  /** Matrix on points in the input lattice frame. */
  readonly weyl: Matrix;
  /** Apply to a residue column and reduce each entry modulo its own modulus. */
  readonly residues: ReeG2Matrix;
  /** Pairing kᵀNj / |T| in turns. The same residue orbits parameterize both sides. */
  readonly numerator: ReeG2Matrix;
}

/** Regular points and regular characters in dual coordinates on one rational torus. */
export interface ReeG2Torus {
  readonly name: ReeG2TorusName;
  /** Word w for the return 3^m wJ, in the supplied simple reflections. */
  readonly word: readonly number[];
  /** Integral part wJ of the return. */
  readonly returnMatrix: Matrix;
  readonly order: Poly;
  /** Canonical residues lie in [0,M) for each listed modulus M. */
  readonly moduli: readonly Poly[];
  /** Exclude multiples of this step in the first coordinate, for every second coordinate. */
  readonly excludedStep: Poly;
  readonly actions: readonly ReeG2Action[];
  /** Number of regular orbits, the multiplicity of the corresponding row and column families. */
  readonly multiplicity: Poly;
  /** Validate Q and a regular parameter and return all equivalent labels. */
  orbit(fieldSize: number | bigint, coordinates: Residues): readonly (readonly bigint[])[];
  /** Convert regular class coordinates to a point in the supplied cocharacter frame, in turns. */
  point(fieldSize: number | bigint, coordinates: Residues): readonly Rational[];
  /** Lift a regular character to an integral weight in the supplied character frame. */
  weight(fieldSize: number | bigint, coordinates: Residues): readonly bigint[];
}

export const zero = new Poly([]);
export const one = new Poly([1]);
export const half = new Rational(1, 2);
export const root3 = CyclotomicNumber.rootOfUnity(12).add(CyclotomicNumber.rootOfUnity(12, -1));
export const sqrt3Q = new Poly([root3], 0.5);
export const t = sqrt3Q.scale(new Rational(1, 3));

const words: Record<ReeG2TorusName, readonly number[]> = {
  R: [],
  V: [0],
  S: [0, 1, 0],
  W: [0, 1, 0, 1, 0],
};

/** Freeze a polynomial matrix for an exposed action or bilinear exponent. */
export function matrix(rows: ReeG2Matrix): ReeG2Matrix {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

// Reduce λ₀Ay₀ modulo 1 using det(tF−I)=0 mod M. The off-diagonal
// entries for S retain the binary coordinate, even when 3^m ≡ 1 mod 4.
function action(F: Matrix, A: Matrix, weyl: Matrix, order: Poly, binary: boolean): ReeG2Action {
  const [a, b] = A[1];
  const n = new Poly([F[1][0] * b + F[0][0] * a]).add(sqrt3Q.scale(-a));
  if (!binary) {
    const entry = matrix([[n]]);
    return Object.freeze({ weyl, residues: entry, numerator: entry });
  }

  const m = order.scale(half);
  const z = new Poly([a]);
  const d = new Poly([A[0][0]]).add(sqrt3Q.add(one.scale(-1)).scale(half.mul(a)));
  const cross = m.scale(a);

  return Object.freeze({
    weyl,
    residues: matrix([
      [n.scale(half), cross.scale(half)],
      [z, d],
    ]),
    numerator: matrix([
      [n, cross],
      [cross, d.mul(m)],
    ]),
  });
}

function apply(row: readonly Poly[], size: number | bigint, parameter: readonly bigint[]) {
  return row.reduce((sum, c, i) => sum + c.evaluate(size).toBigInt() * parameter[i], 0n);
}

function torus(
  group: ReeG2Frobenius,
  name: ReeG2TorusName,
  weyl: readonly Matrix[],
  mParity: 0 | 1 | undefined,
): ReeG2Torus {
  const W = group.W;
  const indices = W.components[0].indices;
  const basis = indices.map((i) => W.simpleroots[i]);
  const inverse = integerInverse(basis);
  const word = Object.freeze(words[name].map((i) => indices[i]));
  const returnMatrix = freezeMatrix(multiply(wordMatrix(W, word), group.J));
  const canonical = (A: Matrix) => multiply(multiply(basis, A), inverse);
  const F = canonical(returnMatrix);
  const trace = F[0][0] + F[1][1];
  const sign = Math.sign(F[0][0] * F[1][1] - F[0][1] * F[1][0]);
  const order = one.shift(1).add(one.add(t.scale(-trace)).scale(sign));
  const binary = name === 'S';
  let moduli: Poly[] = [order];
  let excluded = 1;
  if (binary) {
    moduli = [order.scale(half), one.scale(2)];
    excluded = 4;
  } else if (name === 'R') {
    excluded = 2;
  }

  const excludedStep = order.scale(new Rational(1, excluded));
  const actions = Object.freeze(
    weyl
      .filter((A) => equalMatrices(multiply(A, returnMatrix), multiply(returnMatrix, A)))
      .map((A) => action(F, canonical(A), A, order, binary)),
  );
  const multiplicity = order.add(one.scale(-excluded)).scale(new Rational(1, actions.length));

  function regular(size: number | bigint, coordinates: Residues) {
    reeField(size, mParity);
    const values = coordinates.map(integer);
    const bounds = moduli.map((p) => p.evaluate(size).toBigInt());

    if (
      values.length !== bounds.length ||
      values.some((v, i) => v < 0n || v >= bounds[i]) ||
      values[0] % excludedStep.evaluate(size).toBigInt() === 0n
    ) {
      throw new RangeError(`Expected canonical regular coordinates on Ree torus ${name}`);
    }
    return { values, bounds };
  }

  function orbit(size: number | bigint, coordinates: Residues) {
    const { values, bounds } = regular(size, coordinates);

    return Object.freeze(
      actions.map((A) =>
        Object.freeze(
          A.residues.map((row, i) => {
            const r = apply(row, size, values) % bounds[i];
            return (r + bounds[i]) % bounds[i];
          }),
        ),
      ),
    );
  }

  function point(size: number | bigint, coordinates: Residues) {
    const {
      values: [i, j = 0n],
    } = regular(size, coordinates);
    const v = t.evaluate(size).toBigInt();
    const factor = new Rational(i * BigInt(sign), order.evaluate(size).toBigInt());
    // y₀=(tF−I)⁻¹ e₀, with y₁=e₀/2 on the noncyclic torus.
    const x = factor.mul(v * BigInt(F[1][1]) - 1n).add(new Rational(j, 2));
    const y = factor.mul(-v * BigInt(F[1][0]));

    return Object.freeze(inverse.map(([a, b]) => moduloOne(x.mul(a).add(y.mul(b)))));
  }

  function weight(size: number | bigint, coordinates: Residues) {
    const {
      values: [k, l = 0n],
    } = regular(size, coordinates);
    const s = sqrt3Q.evaluate(size).toBigInt();
    const x = (l * order.evaluate(size).toBigInt()) / 4n;
    const y = k * (s - BigInt(trace)) + x * ((s - 1n) / 2n);

    return Object.freeze(basis[0].map((a, i) => BigInt(a) * x + BigInt(basis[1][i]) * y));
  }

  return Object.freeze({
    name,
    word,
    returnMatrix,
    order,
    moduli: Object.freeze(moduli),
    excludedStep,
    actions,
    multiplicity,
    orbit,
    point,
    weight,
  });
}

/** Construct all four returns and their rational Weyl centralizers once per catalog. */
export function reeTori(
  group: ReeG2Frobenius,
  mParity: 0 | 1 | undefined,
): Readonly<Record<ReeG2TorusName, ReeG2Torus>> {
  const weyl = enumerateWeylGroup(group.W).elements.map(({ word }) =>
    freezeMatrix(wordMatrix(group.W, word)),
  );
  const create = (name: ReeG2TorusName) => torus(group, name, weyl, mParity);

  return { R: create('R'), V: create('V'), S: create('S'), W: create('W') };
}
