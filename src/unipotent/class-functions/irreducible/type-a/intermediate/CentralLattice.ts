import { finiteField } from '../../../../../algebra/FiniteField.js';
import { bigInverse, transpose } from '../../../../../algebra/Matrix.js';
import { integer, modularInverse, Rational } from '../../../../../algebra/Rational.js';
import { moduloOne } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  fixedTorusLattice,
  torusDigits,
} from '../../../../../rootdata/semisimple/tori/RationalTorusPoints.js';
import { centralPairing } from '../../../symbolic/CentralTorus.js';
import { compatibleWeight, geometricOrder, mod } from './CentralKernel.js';
import type {
  IntermediateTypeADomain as Domain,
  IntermediateTypeAClassLift,
  IntermediateTypeARow,
  IntermediateTypeARowLift,
} from './CatalogTypes.js';

type Vector = readonly bigint[];
type Matrix = readonly Vector[];
type Point = readonly Rational[];

function dot(row: Vector, x: Vector): bigint {
  return row.reduce((sum, v, i) => sum + v * x[i], 0n);
}

function point(matrix: Matrix, x: Point): Rational[] {
  return matrix.map((row) =>
    moduloOne(row.reduce((sum, v, i) => sum.add(x[i].mul(v)), new Rational(0))),
  );
}

/** Solve the two discrepancy equations on the original lattices. If U L V
 * is Smith diagonal, torus digits are read through V and weights through V^−t. */
export function centralLattice(domain: Domain, size: number | bigint) {
  const { kernelOrder, kernelCoordinates: b, step, frobenius: M, dimension } = domain;
  const field = finiteField(size, 0),
    q = field.q;
  const Q = q - BigInt(step),
    n = BigInt(dimension);
  const m = BigInt(kernelOrder),
    u = BigInt(geometricOrder(domain, step, field));
  const g = BigInt(domain.obstructionCount),
    ell = BigInt(domain.determinantIndex);

  const { diagonal, left, right } = fixedTorusLattice(M, q);
  const zero = b.map(() => 0n);
  const Ub = left.map((row) => dot(row, b));
  const dual = transpose(bigInverse(right));
  const rightT = transpose(right);
  const discrepancy = (xi: Rational) => xi.mul(-BigInt(step) * Q);

  // m Q ξ=j mod Q. Invert its characteristic part on the geometric points.
  function scalar(j: number): Rational {
    return new Rational(mod(BigInt(j) * modularInverse(m / u, u * Q), u * Q), u * Q);
  }

  function torus(j: number, digits: Vector = zero): Point {
    const c = discrepancy(scalar(j));
    return point(
      right,
      diagonal.map((d, i) => c.mul(Ub[i]).add(digits[i]).div(d)),
    );
  }

  function* points(j: number): Generator<Point, void, undefined> {
    for (const digits of torusDigits(diagonal)) {
      yield torus(j, digits);
    }
  }

  function* weights(): Generator<Vector, void, undefined> {
    for (const digits of torusDigits(diagonal)) {
      yield dual.map((row) => dot(row, digits));
    }
  }

  function checkedPoint(xi: Rational, t: Point): Point {
    centralPairing(
      q,
      M,
      zero,
      t,
      b.map((x) => discrepancy(xi).mul(x)),
    );
    return t.map(moduloOne);
  }

  function translate(t: Point, a: Rational): Point {
    return t.map((v, i) => moduloOne(v.add(a.mul(b[i]))));
  }

  function liftClass(input: IntermediateTypeAClassLift, determinant: bigint) {
    const { scalar: xi, torus: coordinates = [] } = input;
    const t = checkedPoint(xi, coordinates);
    if (
      xi.mul(u * Q).denominator !== 1n ||
      moduloOne(xi.mul(n).sub(new Rational(determinant, Q))).numerator !== 0n
    ) {
      throw new RangeError(
        'Use a correcting scalar in the geometric kernel fibre with the given determinant',
      );
    }

    const obstruction = Number(mod(xi.mul(m * Q).toBigInt(), g));
    const target = scalar(obstruction);

    // Solve Q a − u z = u Q (ξ − ξ₀). The remaining choices form the order-g action.
    const delta = xi
      .sub(target)
      .mul(u * Q)
      .toBigInt();
    const a = mod((delta / g) * modularInverse(Q / g, u / g), u / g);
    const shift = new Rational(a, u);
    return { obstruction, torus: translate(t, shift), shift: target.sub(xi).add(shift) };
  }

  function weight(values: readonly (number | bigint)[] = zero) {
    if (values.length !== zero.length) {
      throw new RangeError('Supply one weight per central torus direction');
    }
    const w = values.map(integer);
    const digits = rightT.map((row) => dot(row, w));
    const residues = digits.map((x, i) => mod(x, diagonal[i]));
    const correction = digits.map((x, i) => (x - residues[i]) / diagonal[i]);
    // w−w₀=Lᵗv contributes v·b(1−εq) to the scalar weight.
    const offset = -BigInt(step) * Q * dot(Ub, correction);
    return { torusWeight: dual.map((row) => dot(row, residues)), offset };
  }

  function liftRow(input: IntermediateTypeARowLift, e: bigint) {
    const w = input.torusWeight?.map(integer) ?? zero;
    const { torusWeight, offset } = weight(w);
    const s = compatibleWeight(b, Number(u), Q, e, w, input.scalarWeight) + offset;
    const base = dot(b, torusWeight);

    // Normalize modulo gcd(n,uQ)=uℓ. The m/u factor permutes the ℓ choices.
    const l = mod(((s - base) / u) * modularInverse(m / u, ell), ell);
    const target = base + m * l;
    const k = mod(((s - target) / (u * ell)) * modularInverse(n / (u * ell), Q / ell), Q / ell);
    return { torusWeight, scalarWeight: target, extension: Number(l), shift: new Rational(k, Q) };
  }

  function* extensions(
    w: Vector,
    e: bigint,
  ): Generator<
    Pick<IntermediateTypeARow, 'extension' | 'scalarWeight' | 'torusWeight'>,
    void,
    undefined
  > {
    const base = dot(b, w);
    for (let i = 0n; i < ell; i++) {
      const scalarWeight = base + m * i;
      if ((scalarWeight + e) % Q === 0n) {
        yield { extension: Number(i), scalarWeight, torusWeight: w };
      }
    }
  }

  return {
    q,
    Q,
    scalar,
    torus,
    points,
    weights,
    weight,
    translate,
    checkedPoint,
    liftClass,
    liftRow,
    extensions,
  };
}

export type CentralLattice = ReturnType<typeof centralLattice>;
